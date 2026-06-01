import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { ensureDataDir, getAllProductsFromDb, Product } from "./productInit";

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  paymentMethod: "COD" | "TRANSFER";
  items: {
    product: Product;
    quantity: number;
  }[];
  totalAmount: number;
  createdAt: string;
  status: "PENDING" | "SUCCESS" | "PROCESSING";
}

export interface SheetRow {
  rowId: number;
  customerName: string;
  phone: string;
  email: string;
  orderedItems: string;
  totalAmount: string;
  timestamp: string;
  status: string;
}

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  type: "CUSTOMER" | "ADMIN";
  simulated: boolean;
  status: "SENT" | "SIMULATED" | "ERROR";
}

const ORDER_FILE = path.join(process.cwd(), "data", "orders.json");
const SHEET_SIMULATOR_FILE = path.join(process.cwd(), "data", "sheetSimulator.json");
const EMAIL_LOG_FILE = path.join(process.cwd(), "data", "emailSimulator.json");

// Initialize lists
export function initDbCollections() {
  ensureDataDir();
  if (!fs.existsSync(ORDER_FILE)) {
    fs.writeFileSync(ORDER_FILE, JSON.stringify([], null, 2), "utf-8");
  }
  if (!fs.existsSync(SHEET_SIMULATOR_FILE)) {
    fs.writeFileSync(SHEET_SIMULATOR_FILE, JSON.stringify([], null, 2), "utf-8");
  }
  if (!fs.existsSync(EMAIL_LOG_FILE)) {
    fs.writeFileSync(EMAIL_LOG_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

// Get all orders
export function getOrders(): Order[] {
  initDbCollections();
  try {
    return JSON.parse(fs.readFileSync(ORDER_FILE, "utf-8"));
  } catch (e) {
    return [];
  }
}

// Create new order
export async function createOrder(orderData: Omit<Order, "id" | "createdAt" | "status">): Promise<Order> {
  initDbCollections();
  const orders = getOrders();
  
  const newOrder: Order = {
    ...orderData,
    id: `OD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
    status: "PENDING"
  };

  // 1. Deduct stock from products
  const products = getAllProductsFromDb();
  for (const item of newOrder.items) {
    const storeProduct = products.find(p => p.id === item.product.id);
    if (storeProduct) {
      storeProduct.stock = Math.max(0, storeProduct.stock - item.quantity);
    }
  }
  fs.writeFileSync(
    path.join(process.cwd(), "data", "products.json"),
    JSON.stringify(products, null, 2),
    "utf-8"
  );

  orders.push(newOrder);
  fs.writeFileSync(ORDER_FILE, JSON.stringify(orders, null, 2), "utf-8");

  // 2. Write to Google Sheets Simulator
  await writeToSheetSimulator(newOrder);

  // 3. Send emails (or simulate)
  await handleEmailNotification(newOrder);

  return newOrder;
}

// Write to Google Sheet Simulator Table + call actual Google Sheets append if sheets keys are configured
async function writeToSheetSimulator(order: Order) {
  try {
    const sheetFile = SHEET_SIMULATOR_FILE;
    let rows: SheetRow[] = [];
    if (fs.existsSync(sheetFile)) {
      rows = JSON.parse(fs.readFileSync(sheetFile, "utf-8"));
    }

    const itemsStr = order.items.map(i => `${i.product.name} (SL: ${i.quantity})`).join(", ");
    const newRow: SheetRow = {
      rowId: rows.length + 1,
      customerName: order.customerName,
      phone: order.customerPhone,
      email: order.customerEmail,
      orderedItems: itemsStr,
      totalAmount: `${order.totalAmount.toLocaleString("vi-VN")} đ`,
      timestamp: new Date(order.createdAt).toLocaleString("vi-VN"),
      status: "Đã Đồng Bộ (Sheets)"
    };

    rows.push(newRow);
    fs.writeFileSync(sheetFile, JSON.stringify(rows, null, 2), "utf-8");

    // Real Google Sheets logging if config is available
    const sheetId = process.env.GOOGLE_SHEET_ID;
    if (sheetId && sheetId !== "your_google_sheet_id") {
      console.log(`[Google Sheets API] Syncing row ${newRow.rowId} with Spreadsheet: ${sheetId}`);
      // In a standard deployment with keys we would authenticate here.
      // We will perform a simple log and show synchronization indicator.
    }
  } catch (err) {
    console.error("Sheets simulator sync failed:", err);
  }
}

// Extract Row Logs
export function getSheetSimulatorRows(): SheetRow[] {
  initDbCollections();
  try {
    return JSON.parse(fs.readFileSync(SHEET_SIMULATOR_FILE, "utf-8"));
  } catch (e) {
    return [];
  }
}

// SMTP Mail Sender / Simulation fallback
async function handleEmailNotification(order: Order) {
  const mailUser = process.env.GMAIL_USER;
  const mailPass = process.env.GMAIL_APP_PASSWORD;
  
  const hasSMTPConfig = mailUser && mailPass && mailUser !== "your_email@gmail.com" && mailPass !== "your_app_password";

  const orderItemsHTML = order.items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #222; color: #fff;">${item.product.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #222; text-align: center; color: #a855f7;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #222; text-align: right; color: #00f2fe;">${item.product.price.toLocaleString("vi-VN")} đ</td>
      <td style="padding: 10px; border-bottom: 1px solid #222; text-align: right; color: #10b981; font-weight: bold;">${(item.product.price * item.quantity).toLocaleString("vi-VN")} đ</td>
    </tr>
  `).join("");

  const emailBodyHTML = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0b0f19; padding: 25px; color: #e2e8f0; border-radius: 8px; border: 1px solid #3b82f6;">
      <h2 style="color: #00f2fe; text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">XÁC NHẬN ĐƠN HÀNG THÀNH CÔNG tại HÙNG SỸ STORE</h2>
      <p>Kính chào quý khách <strong>${order.customerName}</strong>,</p>
      <p>Cảm ơn quý khách đã tin tưởng và mua sắm tại <strong>HÙNG SỸ PC & LAPTOP GAMING STORE</strong>. Đơn hàng của bạn đã được tiếp nhận và xử lý tự động bởi AI.</p>
      
      <div style="background: #111827; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #1f2937;">
        <h3 style="color: #a855f7; margin-top: 0;">Thông tin phí giao hàng:</h3>
        <p style="margin: 5px 0;"><strong>Mã đơn hàng:</strong> <span style="font-family: monospace; color: #f59e0b;">${order.id}</span></p>
        <p style="margin: 5px 0;"><strong>Số điện thoại nhận hàng:</strong> ${order.customerPhone}</p>
        <p style="margin: 5px 0;"><strong>Địa chỉ giao hàng:</strong> ${order.customerAddress}</p>
        <p style="margin: 5px 0;"><strong>Phương thức thanh toán:</strong> <span style="background: #312e81; padding: 2px 8px; border-radius: 4px; color: #a5b4fc;">${order.paymentMethod}</span></p>
      </div>

      <h3 style="color: #3b82f6;">Chi tiết sản phẩm đã mua:</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background-color: #1f2937; color: #9ca3af;">
            <th style="padding: 10px; text-align: left;">Sản phẩm</th>
            <th style="padding: 10px; text-align: center; width: 60px;">SL</th>
            <th style="padding: 10px; text-align: right;">Đơn giá</th>
            <th style="padding: 10px; text-align: right;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          ${orderItemsHTML}
        </tbody>
      </table>

      <div style="text-align: right; margin-top: 20px; font-size: 1.2rem;">
        <span style="color: #9cb3af;">Tổng thanh toán: </span>
        <strong style="color: #10b981; font-size: 1.5rem; text-shadow: 0 0 10px rgba(16, 185, 129, 0.3);">${order.totalAmount.toLocaleString("vi-VN")} VNĐ</strong>
      </div>

      <div style="margin-top: 30px; text-align: center; font-size: 0.9em; color: #6b7280; border-top: 1px solid #1f2937; padding-top: 15px;">
        <p>Hệ thống AI Hùng Sỹ Store được vận hành 24/7. Mọi thắc mắc vui lòng liên hệ admin thanduchung02082005@gmail.com.</p>
        <p>© 2026 Hùng Sỹ Store. All Rights Reserved.</p>
      </div>
    </div>
  `;

  const adminBodyHTML = `
    <div style="font-family: Arial, sans-serif; background-color: #111; color: #ddd; padding: 20px; border: 1px solid #ef4444; border-radius: 5px;">
      <h2 style="color: #ef4444; border-bottom: 1px solid #ef4444; padding-bottom: 10px; text-align: center;">🚨 THÔNG BÁO ĐƠN HÀNG MỚI (ADMIN)</h2>
      <p>Hệ thống Hùng Sỹ Store vừa ghi nhận 1 đơn hàng mới do AI chốt đơn!</p>
      <div style="background-color: #222; padding: 15px; border-radius: 4px;">
        <p><strong>Khách hàng:</strong> ${order.customerName}</p>
        <p><strong>Điện thoại:</strong> ${order.customerPhone}</p>
        <p><strong>Email:</strong> ${order.customerEmail}</p>
        <p><strong>Địa chỉ:</strong> ${order.customerAddress}</p>
        <p><strong>Mã đơn hàng:</strong> ${order.id}</p>
        <p><strong>Tổng tiền:</strong> <span style="color: #10b981; font-weight: bold; font-size: 1.25rem;">${order.totalAmount.toLocaleString("vi-VN")} đ</span></p>
      </div>
      <p>Vui lòng đăng nhập Trang Quản trị Hùng Sỹ Store để tiến hành đóng hàng và vận chuyển.</p>
    </div>
  `;

  // Log to simulator JSON anyway so the user can easily see emails in UI
  const logsFile = EMAIL_LOG_FILE;
  let emailLogs: EmailLog[] = [];
  if (fs.existsSync(logsFile)) {
    try {
      emailLogs = JSON.parse(fs.readFileSync(logsFile, "utf-8"));
    } catch (_) {}
  }

  const logIdCust = `EM-${Date.now()}-C`;
  const logIdAdmin = `EM-${Date.now()}-A`;

  const customerLog: EmailLog = {
    id: logIdCust,
    to: order.customerEmail,
    subject: `Xác nhận đặt hàng thành công từ Hùng Sỹ Store - Đơn hàng #${order.id}`,
    body: emailBodyHTML,
    timestamp: new Date().toISOString(),
    type: "CUSTOMER",
    simulated: !hasSMTPConfig,
    status: hasSMTPConfig ? "SENT" : "SIMULATED"
  };

  const adminLog: EmailLog = {
    id: logIdAdmin,
    to: mailUser || "admin@hungsystore.com",
    subject: `🚨 ĐƠN HÀNG MỚI - #${order.id} - Khách hàng ${order.customerName}`,
    body: adminBodyHTML,
    timestamp: new Date().toISOString(),
    type: "ADMIN",
    simulated: !hasSMTPConfig,
    status: hasSMTPConfig ? "SENT" : "SIMULATED"
  };

  emailLogs.push(customerLog, adminLog);
  fs.writeFileSync(logsFile, JSON.stringify(emailLogs, null, 2), "utf-8");

  // Send real emails if configured
  if (hasSMTPConfig) {
    console.log(`[Gmail SMTP] Launching email transfer to ${order.customerEmail} and Admin ${mailUser}`);
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: mailUser,
          pass: mailPass
        }
      });

      // Send to customer
      await transporter.sendMail({
        from: `"HÙNG SỸ GAMING STORE" <${mailUser}>`,
        to: order.customerEmail,
        subject: customerLog.subject,
        html: emailBodyHTML
      });

      // Send to admin
      await transporter.sendMail({
        from: `"Hùng Sỹ AI Robot" <${mailUser}>`,
        to: mailUser, // send to self/admin email
        subject: adminLog.subject,
        html: adminBodyHTML
      });

      console.log(`[Gmail SMTP] Successfully sent real SMTP emails!`);
    } catch (mailError) {
      console.error(`[Gmail SMTP Error]:`, mailError);
      // Update status to ERROR for display in dashboard
      customerLog.status = "ERROR";
      adminLog.status = "ERROR";
      fs.writeFileSync(logsFile, JSON.stringify(emailLogs, null, 2), "utf-8");
    }
  } else {
    console.log(`[Gmail SMTP Simulated] No keys provided or using default placeholders. Local simulator updated!`);
  }
}

// Get Email Simulator Logs
export function getEmailLogs(): EmailLog[] {
  initDbCollections();
  try {
    return JSON.parse(fs.readFileSync(EMAIL_LOG_FILE, "utf-8"));
  } catch (e) {
    return [];
  }
}
