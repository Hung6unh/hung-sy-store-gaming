import React, { useState, useEffect } from "react";
import { Laptop, Cpu, Award, BadgeHelp, RefreshCw, Sparkles, ShoppingBag, ArrowRight, ShieldCheck, Gamepad2, ArrowUpDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { Product, CartItem, Order } from "./types";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import ChatbotWidget from "./components/ChatbotWidget";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  
  // Search and filter parameters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [sortOption, setSortOption] = useState("benchmark");

  // Order placing details state
  const [successOrder, setSuccessOrder] = useState<{ id: string; details: any } | null>(null);

  // Load cart state from local storage on startup
  useEffect(() => {
    const cached = localStorage.getItem("hungsy_cart");
    if (cached) {
      try {
        setCart(JSON.parse(cached));
      } catch (_) {}
    }
  }, []);

  // Sync cart storage changes
  const saveCartToLocalStorage = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem("hungsy_cart", JSON.stringify(newCart));
  };

  // Fetch products from server Express API
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (selectedCategory !== "all") p.append("category", selectedCategory);
      if (selectedBrand !== "all") p.append("brand", selectedBrand);
      if (searchQuery.trim().length > 0) p.append("search", searchQuery);
      p.append("sort", sortOption);

      const response = await fetch(`/api/products?${p.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Failed to fetch store inventory products", err);
    } finally {
      setLoading(false);
    }
  };

  // Query database on parameter shifts
  useEffect(() => {
    // Debounce searchQuery if necessary, but direct effects are highly smooth and interactive
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [selectedCategory, selectedBrand, searchQuery, sortOption]);

  // Cart operations helpers
  const handleAddToCart = (product: Product) => {
    const existingIdx = cart.findIndex(item => item.product.id === product.id);
    const updated = [...cart];

    if (existingIdx > -1) {
      // Check stock allowance
      if (updated[existingIdx].quantity < product.stock) {
        updated[existingIdx].quantity += 1;
      }
    } else {
      updated.push({ product, quantity: 1 });
    }

    saveCartToLocalStorage(updated);
    // Open cart drawer to provide direct feedback to user
    setCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    const updated = cart.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.min(quantity, item.product.stock) };
      }
      return item;
    });
    saveCartToLocalStorage(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = cart.filter(item => item.product.id !== productId);
    saveCartToLocalStorage(updated);
  };

  const handleClearCart = () => {
    saveCartToLocalStorage([]);
  };

  const handleOrderSuccess = (orderId: string, billingDetails: any) => {
    setSuccessOrder({ id: orderId, details: billingDetails });
  };

  const handleSelectProductById = async (productId: string) => {
    try {
      const response = await fetch(`/api/products/${productId}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.product) {
          setSelectedProduct(data.product);
        }
      } else {
        console.warn(`Product with ID ${productId} not found in store cache.`);
      }
    } catch (err) {
      console.error("Failed to fetch product information by ID", err);
    }
  };

  // Extract unique brands list from currently visible categorisation products
  const hotBrands = ["all", "ASUS", "ASUS ROG", "Acer Predator", "Lenovo Legion", "MSI", "HÙNG SỸ COMPUTER", "Intel", "AMD", "NVIDIA", "Samsung", "Corsair", "G.Skill"];

  return (
    <div className="min-h-screen bg-cyber-dark text-slate-100 flex flex-col relative">
      
      {/* Visual neon grid vector pattern for gamer aesthetic */}
      <div className="absolute inset-0 z-0 opacity-15 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0e152f_1px,transparent_1px),linear-gradient(to_bottom,#0e152f_1px,transparent_1px)] bg-[size:30px_30px]" />
        <div className="absolute top-0 left-0 w-full h-[600px] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent opacity-60" />
      </div>

      {/* Main navigation header */}
      <Navbar
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={(cat) => {
          setSelectedCategory(cat);
          setSelectedBrand("all"); // Reset brand on category toggle
        }}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {/* Main Container body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 relative space-y-8">
        
        {/* Animated Landing Hero Banner Section */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-lg p-6 sm:p-10 border border-purple-500/25 bg-gradient-to-br from-purple-950/40 via-cyber-gray/50 to-cyber-dark overflow-hidden shadow-[0_0_40px_rgba(168,85,247,0.15)]"
        >
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-purple-600 via-cyan-400 to-emerald-500" />
          <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-cyan-400/10 blur-3xl" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Slogan */}
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center space-x-1 border border-cyan-400/35 bg-cyan-950/30 text-cyan-400 font-mono text-[10px] uppercase px-3 py-1 rounded-full font-bold select-none tracking-widest animate-pulse">
                <Sparkles className="h-3 w-3" />
                <span>HE THONG CUA HANG CHUYEN NGHIEP</span>
              </span>
              
              <h2 className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight leading-none uppercase">
                HÙNG SỸ <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">PC & LAPTOP</span> GAMING STORE
              </h2>
              
              <p className="text-xs sm:text-sm text-gray-400 font-sans max-w-lg leading-relaxed">
                Hệ thống chuỗi showroom lắp ráp PC Gaming, Linh kiện, Laptop chính hãng. Tích hợp AI tư vấn cấu hình, benchmark hiệu năng, so sánh đối thủ (GearVN, Phong Vũ, TGDĐ) trực tiếp 24/7 giúp bạn mua hời nhất!
              </p>

              {/* Badges indicators */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <div className="flex items-center space-x-1.5 bg-cyber-dark/60 border border-purple-900/30 px-3 py-1.5 rounded font-mono text-[10px] text-purple-300">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>500+ Gaming Products</span>
                </div>
                <div className="flex items-center space-x-1.5 bg-cyber-dark/60 border border-purple-900/30 px-3 py-1.5 rounded font-mono text-[10px] text-cyan-400">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>AI Autopilot Active</span>
                </div>
                <div className="flex items-center space-x-1.5 bg-cyber-dark/60 border border-purple-900/30 px-3 py-1.5 rounded font-mono text-[10px] text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Bảo hành tận nơi 36 thg</span>
                </div>
              </div>
            </div>

            {/* AI Robotic feature teaser */}
            <div className="lg:col-span-5 border border-cyan-500/20 rounded bg-cyan-950/15 p-5 relative overflow-hidden self-stretch lg:flex lg:flex-col lg:justify-between">
              <div className="absolute top-0 right-0 h-28 w-28 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-400/10 to-transparent pointer-events-none" />
              <div>
                <span className="font-mono text-[8px] text-cyan-400 uppercase tracking-widest block font-bold leading-none mb-1">
                  Robot Advisor Teaser
                </span>
                <h4 className="font-display font-black text-xs text-white uppercase tracking-wider mb-2">
                  Trợ lý tư vấn build cấu hình siêu tốc
                </h4>
                <p className="text-[10px] text-gray-400 leading-relaxed font-sans mb-3 font-mono">
                  Sử dụng công nghệ trí tuệ nhân tạo (OpenAI GPT-4o / Gemini Flash), hãy nhấp vào chatbot phía góc phải dưới màn hình hoặc nút "Hỏi AI" ở bất kỳ trang sản phẩm nào để tính toán ngay!
                </p>
              </div>

              {/* Interactive prompt trigger */}
              <div className="rounded bg-cyber-dark/80 p-2.5 border border-purple-900/30 flex items-center justify-between">
                <span className="font-sans text-[10px] text-purple-300">Mã máy chủ AI kết nối: V2_AUTO_PRO</span>
                <span className="text-[10px] font-bold text-cyan-400 font-mono">ONLINE ●</span>
              </div>
            </div>

          </div>
        </motion.div>

        {/* Subheader Filters bar */}
        <div className="mx-auto flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between border-b border-purple-900/20 pb-5">
          {/* Quick unique Brand filter slider */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
            <span className="font-mono text-[10px] text-gray-500 uppercase shrink-0">Hãng sản xuất:</span>
            {hotBrands.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`py-1 px-3 text-[10px] font-mono tracking-tighter rounded border shrink-0 uppercase cursor-pointer ${
                  selectedBrand === brand
                    ? "bg-purple-600 border-purple-400 text-white"
                    : "bg-cyber-gray/30 border-purple-900/25 text-gray-400 hover:text-white"
                }`}
              >
                {brand === "all" ? "Tất cả các hãng" : brand}
              </button>
            ))}
          </div>

          {/* Sort selection combo dropdown */}
          <div className="flex items-center space-x-2 shrink-0 md:justify-end">
            <ArrowUpDown className="h-4 w-4 text-purple-400 shrink-0" />
            <span className="font-mono text-[10px] text-gray-500 uppercase">Sắp xếp:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-cyber-gray border border-purple-900/40 text-xs text-white uppercase rounded px-3 py-1.5 outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="benchmark">⭐ Đánh giá Gaming cao nhất</option>
              <option value="price-asc">💵 Giá tăng dần</option>
              <option value="price-desc">💵 Giá giảm dần</option>
              <option value="name-asc">🔤 Tên tăng dần</option>
            </select>
          </div>
        </div>

        {/* Product Catalog Grid view */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-10 w-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="font-mono text-xs text-cyan-400 uppercase tracking-widest animate-pulse">
              Đang đồng bộ cơ sở dữ liệu 500 linh kiện gaming...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 rounded border border-dashed border-purple-900/20 bg-cyber-dark/40">
            <p className="text-xs text-gray-500 font-mono">
              Hệ thống không tìm thấy sản phẩm phù hợp phân khúc hoặc tên bạn từ khóa "{searchQuery}" kìa. Hãy nhấp chọn nút "Tất cả" để làm sạch bộ lọc!
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setSelectedBrand("all");
                setSortOption("benchmark");
              }}
              className="mt-4 rounded bg-purple-600 hover:bg-cyan-400 hover:text-cyber-dark px-4 py-1.5 text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer"
            >
              Hồi Phục Bộ Lọc
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            
            {/* Total search volume descriptor */}
            <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase select-none">
              <span>Đang nhận dạng hàng loạt: {products.length} sản phẩm tương thích</span>
              <span>HUNG SY STORE CATALOG ENGINE</span>
            </div>

            {/* Visual catalog card items container with fade-in stagger animation */}
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onSelect={(product) => setSelectedProduct(product)}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </motion.div>
          </div>
        )}

      </main>

      {/* Persistent Chatbot Floating icon component */}
      <ChatbotWidget onSelectProductById={handleSelectProductById} />

      {/* Overlay Slide Cart Drawer */}
      {cartOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs" onClick={() => setCartOpen(false)} />
          <CartDrawer
            cart={cart}
            onClose={() => setCartOpen(false)}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onOrderSuccess={handleOrderSuccess}
          />
        </>
      )}

      {/* Audit Sync database logs dashboard container */}
      {adminOpen && (
        <AdminPanel
          onClose={() => setAdminOpen(false)}
          orders={[]} // automatically queries endpoints internally
        />
      )}

      {/* Selected Product specifications and AI detailed report dialog Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onSelectProductById={handleSelectProductById}
        />
      )}

      {/* Detailed invoice box success indicator */}
      <AnimatePresence>
        {successOrder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cyber-dark/90 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl rounded-lg border border-emerald-500/40 bg-[#090e18] shadow-2xl p-6 text-center space-y-4 shadow-emerald-500/10"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-950/30 border border-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-8 w-8 text-emerald-400 animate-bounce" />
              </div>

              <h2 className="font-display text-lg font-black text-white uppercase tracking-wider">
                🎉 KHỞI TẠO ĐƠN HÀNG THÀNH CÔNG!
              </h2>

              <p className="text-xs text-gray-400 font-sans max-w-md mx-auto">
                Cảm ơn <strong>{successOrder.details.name}</strong>, AI robot đã tự động xếp dỡ hàng và chốt đơn máy tính. Bạn vừa ghim đơn mã số <code className="text-amber-400 font-mono bg-cyber-dark/50 px-1.5 py-0.5 rounded text-xs">{successOrder.id}</code> thành công!
              </p>

              {/* Order payment instructions mapping */}
              <div className="rounded border border-purple-900/30 bg-cyber-dark/60 p-4 font-mono text-xs text-left text-gray-300 space-y-2.5 max-w-md mx-auto">
                <div className="flex justify-between border-b border-purple-950/20 pb-1.5">
                  <span className="text-gray-500">Người nhận:</span>
                  <span className="text-white font-bold">{successOrder.details.name}</span>
                </div>
                <div className="flex justify-between border-b border-purple-950/20 pb-1.5">
                  <span className="text-gray-500">Số điện thoại:</span>
                  <span className="text-white font-bold">{successOrder.details.phone}</span>
                </div>
                <div className="flex justify-between border-b border-purple-950/20 pb-1.5">
                  <span className="text-gray-500">Phương thức thanh toán:</span>
                  <span className="text-cyan-400 font-bold uppercase">{successOrder.details.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Thanh toán:</span>
                  <span className="text-emerald-400 font-bold">{successOrder.details.total.toLocaleString("vi-VN")} VNĐ</span>
                </div>

                {successOrder.details.paymentMethod === "TRANSFER" && (
                  <div className="mt-4 pt-3 border-t border-purple-900/20 text-center space-y-3">
                    <span className="text-[10px] text-cyan-400 block uppercase font-bold tracking-wider">🤖 HOÁ ĐỒN CHUYỂN KHOẢN NGÂN HÀNG QUÉT QR</span>
                    
                    {/* Simulated visual QR scan code */}
                    <div className="mx-auto h-28 w-28 bg-white p-1 rounded-sm flex items-center justify-center shadow-lg relative">
                      <div className="absolute inset-0 border border-purple-600/30 rounded" />
                      
                      {/* Synthetic grid representing bank qr */}
                      <div className="grid grid-cols-6 gap-0.5 w-full h-full bg-[#111] p-1.5 rounded bg-white">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`rounded-sm ${(i % 3 === 0 || i % 7 === 0 || i < 8 || i > 28) ? "bg-[#000]" : "bg-white"}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[9px] text-gray-500 leading-relaxed font-sans max-w-xs mx-auto">
                      Chuyển nội dung: <code className="bg-[#05060a] text-amber-400 px-1 rounded">{successOrder.id}</code> về STK chính thức Hùng Sỹ Store hoặc quét mã QR trên để hệ thống ghi tự động xuất xưởng.
                    </p>
                  </div>
                )}
              </div>

              {/* Log triggers and action footer */}
              <div className="pt-2">
                <button
                  onClick={() => setSuccessOrder(null)}
                  className="rounded bg-gradient-to-r from-purple-600 to-cyan-400 hover:from-purple-500 hover:to-cyan-300 text-cyber-dark text-xs font-black uppercase tracking-widest px-8 py-2.5 shadow-md shadow-cyan-400/10 cursor-pointer"
                >
                  Tiếp Tục Trải Nghiệm Shop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styled system footer */}
      <footer className="z-10 border-t border-purple-900/20 bg-cyber-dark/80 py-6 mt-12 select-none font-mono text-[10px] text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <span className="font-display font-black text-white uppercase text-xs">HÙNG SỸ STORE © 2026</span>
            <p className="font-sans text-[10px]">Cơ sở 1: Hà Nội | Cơ sở 2: Đà Nẵng | Hotline kỹ thuật: 1900.xxxx</p>
          </div>
          <div className="text-center md:text-right space-y-1 font-sans">
            <span className="text-[10px] text-cyan-400 font-mono uppercase block font-bold">Autopilot AI Agent active</span>
            <p className="text-[9px]">Build successfully with Google AI Studio Sandbox for thanduchung02082005@gmail.com</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
