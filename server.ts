import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { getAllProductsFromDb, generate500Products } from "./server/productInit";
import { analyzeProductWithAi, chatWithAi } from "./server/aiService";
import { createOrder, getOrders, getSheetSimulatorRows, getEmailLogs } from "./server/dbController";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Express parser
  app.use(express.json());

  // Make sure at least 500 products are loaded and cached
  console.log("Preloading systems databases...");
  try {
    generate500Products();
  } catch (err) {
    console.error("Failed to pregenerate products", err);
  }

  // API: Get List of products with filter, search, pagination
  app.get("/api/products", (req, res) => {
    try {
      const allProducts = getAllProductsFromDb();
      const { category, search, brand, sort, tag, limit } = req.query;

      let filtered = [...allProducts];

      if (category && category !== "all") {
        filtered = filtered.filter(p => p.category === String(category).toLowerCase());
      }

      if (brand && brand !== "all") {
        filtered = filtered.filter(p => p.brand.toLowerCase() === String(brand).toLowerCase());
      }

      if (tag) {
        filtered = filtered.filter(p => p.tags.includes(String(tag).toLowerCase()));
      }

      if (search) {
        const query = String(search).toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(query) || 
          p.brand.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.tags.some(t => t.toLowerCase().includes(query))
        );
      }

      // Sorting
      if (sort === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sort === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sort === "name-asc") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sort === "benchmark") {
        // Sort by benchmark evaluation score (numerical ranking)
        filtered.sort((a, b) => {
          const scoreA = parseFloat(String(a.benchmark["Điểm đánh giá"] || a.benchmark["Đánh giá Gaming"] || "0"));
          const scoreB = parseFloat(String(b.benchmark["Điểm đánh giá"] || b.benchmark["Đánh giá Gaming"] || "0"));
          return scoreB - scoreA;
        });
      }

      // Limit results
      const totalCount = filtered.length;
      if (limit) {
        filtered = filtered.slice(0, parseInt(String(limit), 10));
      }

      res.json({
        products: filtered,
        count: filtered.length,
        total: totalCount
      });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to load products: " + err.message });
    }
  });

  // API: Get details for single product
  app.get("/api/products/:id", (req, res) => {
    try {
      const allProducts = getAllProductsFromDb();
      const product = allProducts.find(p => p.id === req.params.id);
      
      if (!product) {
        return res.status(404).json({ error: "Sản phẩm không tồn tại" });
      }

      // Fetch similar ones
      const similar = allProducts
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 5);

      res.json({
        product,
        similar
      });
    } catch (err: any) {
      res.status(500).json({ error: "Error reading product metadata: " + err.message });
    }
  });

  // API: Analyze product using AI (Triggered on detail click)
  app.post("/api/ai/product-analyze", async (req, res) => {
    try {
      const { productId } = req.body;
      const allProducts = getAllProductsFromDb();
      const product = allProducts.find(p => p.id === productId);

      if (!product) {
        return res.status(404).json({ error: "Sản phẩm không tìm thấy để phân tích" });
      }

      const similar = allProducts
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

      console.log(`Analyzing product ${product.name} with AI...`);
      const analysis = await analyzeProductWithAi(product, similar);
      res.json({ analysis });
    } catch (err: any) {
      res.status(500).json({ error: "AI analysis failed: " + err.message });
    }
  });

  // API: Chat chatbot custom general interface
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Yêu cầu lịch sử tin nhắn dạng mảng." });
      }

      const allProducts = getAllProductsFromDb();
      console.log("Chatbot responding with AI...");
      const reply = await chatWithAi(messages, allProducts);
      res.json({ reply });
    } catch (err: any) {
      res.status(500).json({ error: "AI chatbot answer crashed: " + err.message });
    }
  });

  // API: POST purchase trigger checkout
  app.post("/api/orders", async (req, res) => {
    try {
      const { customerName, customerPhone, customerEmail, customerAddress, paymentMethod, items, totalAmount } = req.body;
      
      if (!customerName || !customerPhone || !customerEmail || !customerAddress || !items || items.length === 0) {
        return res.status(400).json({ error: "Vui lòng nhập đầy đủ thông tin giao hàng và giỏ hàng!" });
      }

      const created = await createOrder({
        customerName,
        customerPhone,
        customerEmail,
        customerAddress,
        paymentMethod,
        items,
        totalAmount
      });

      res.status(201).json({ success: true, order: created });
    } catch (err: any) {
      res.status(500).json({ error: "Đặt hàng bất thành: " + err.message });
    }
  });

  // API: Get Logs dashboard for spreadsheet rows and mail systems
  app.get("/api/admin/logs", (req, res) => {
    try {
      const orders = getOrders();
      const sheets = getSheetSimulatorRows();
      const emails = getEmailLogs();
      res.json({ orders, sheets, emails });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to extract audit logs: " + err.message });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Running in DEVELOPMENT mode, mounting Vite handler...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Running in PRODUCTION mode, serving static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=============================================================`);
    console.log(`🤖 HÙNG SỸ STORE ACTIVE AT: http://0.0.0.0:${PORT}`);
    console.log(`📦 500 premium PC products loaded.`);
    console.log(`=============================================================`);
  });
}

startServer();
