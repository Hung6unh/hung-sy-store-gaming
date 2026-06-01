import React, { useState } from "react";
import { X, Trash2, ShoppingBag, Truck, HelpCircle, CheckCircle2, ShieldCheck, CreditCard } from "lucide-react";
import { CartItem } from "../types";

interface CartDrawerProps {
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onOrderSuccess: (orderId: string, billingDetails: any) => void;
}

export default function CartDrawer({
  cart,
  onClose,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onOrderSuccess
}: CartDrawerProps) {
  // Navigation tabs inside drawer: "cart" or "checkout"
  const [view, setView] = useState<"cart" | "checkout">("cart");
  const [submitting, setSubmitting] = useState(false);
  const [errMessage, setErrMessage] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    paymentMethod: "COD" as "COD" | "TRANSFER"
  });

  const totalCartValue = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit trigger to express server
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email || !formData.address) {
      setErrMessage("Vui lòng nhập đầy đủ tất cả thông tin giao hàng!");
      return;
    }

    setSubmitting(true);
    setErrMessage(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.name,
          customerPhone: formData.phone,
          customerEmail: formData.email,
          customerAddress: formData.address,
          paymentMethod: formData.paymentMethod,
          items: cart,
          totalAmount: totalCartValue
        })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Lỗi xử lý thanh toán.");
      }

      const result = await response.json();
      if (result.success && result.order) {
        onOrderSuccess(result.order.id, {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          paymentMethod: formData.paymentMethod,
          total: totalCartValue
        });
        onClearCart();
      }
    } catch (err: any) {
      setErrMessage(err.message || "Đặt hàng gặp sự cố, xin thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-purple-900/30 bg-[#090b16] shadow-2xl shadow-purple-950/40">
      
      {/* Drawer Header */}
      <div className="flex items-center justify-between border-b border-purple-900/40 px-5 py-4">
        <div className="flex items-center space-x-2">
          <ShoppingBag className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-sm font-black uppercase text-white tracking-wider">
            {view === "cart" ? "Giỏ Hàng Của Bạn" : "Thủ tục đặt mua"}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="rounded bg-cyber-gray p-1 text-gray-400 hover:text-white transition-colors"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* If cart empty */}
      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-950/20 border border-purple-900/10 text-gray-500">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <p className="text-xs text-gray-400 max-w-[200px] leading-relaxed">
            Giỏ hàng trống trơn. Hãy quay lại khám phá thêm linh kiện gaming nhé!
          </p>
          <button
            onClick={onClose}
            className="mt-4 rounded bg-purple-600 hover:bg-cyan-400 hover:text-cyber-dark px-4 py-1.5 text-[10px] font-bold tracking-widest uppercase text-white transition-colors cursor-pointer"
          >
            Tiếp Tục Mua Sắm
          </button>
        </div>
      ) : (
        <>
          {/* Main flow views */}
          {view === "cart" ? (
            /* Tab 1: View items */
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center space-x-3 rounded border border-purple-900/20 bg-cyber-dark/40 p-3"
                >
                  {/* Category placeholder representation to avoid heavy real image assets load errors */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-purple-950/30 text-cyan-400 border border-purple-900/10">
                    <span className="font-mono text-[9px] font-black uppercase">{item.product.category.substring(0, 3)}</span>
                  </div>

                  {/* Title and pricing details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="line-clamp-1 text-xs font-bold text-white tracking-tight" title={item.product.name}>
                      {item.product.name}
                    </h4>
                    <span className="font-mono text-[10px] text-cyan-400">
                      {item.product.price.toLocaleString("vi-VN")} đ
                    </span>
                  </div>

                  {/* Quantifier increment buttons */}
                  <div className="flex items-center border border-purple-900/40 rounded bg-cyber-gray/40">
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      className="px-2 py-0.5 text-xs text-gray-400 hover:text-white"
                    >
                      -
                    </button>
                    <span className="px-2.5 text-xs font-mono font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      className="px-2 py-0.5 text-xs text-gray-400 hover:text-white"
                      disabled={item.quantity >= item.product.stock}
                    >
                      +
                    </button>
                  </div>

                  {/* Trash action */}
                  <button
                    onClick={() => onRemoveFromCart(item.product.id)}
                    className="p-1 text-gray-500 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Xóa khỏi giỏ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Tab 2: Billing Form checkout details */
            <form onSubmit={handleCheckoutSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="rounded border border-cyan-400/20 bg-cyan-950/10 p-3 text-[10px] text-cyan-400 leading-relaxed font-mono">
                📌 Hệ thống AI Hùng Sỹ Store hỗ trợ ship COD toàn quốc hoặc Chuyển khoản ngân hàng siêu tốc! Đơn hàng sẽ gửi đồng bộ trực tiếp Gmail và Google Sheets.
              </div>

              {/* Họ tên */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-purple-400 mb-1">
                  Họ và tên khách hàng *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full rounded border border-purple-900/50 bg-cyber-dark py-2 px-3 text-xs text-white placeholder-gray-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* SĐT */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-purple-400 mb-1">
                  Số điện thoại nhận hàng *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: 0987654321"
                  className="w-full rounded border border-purple-900/50 bg-cyber-dark py-2 px-3 text-xs text-white placeholder-gray-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-purple-400 mb-1">
                  Email nhận hóa đơn *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: customercut@gmail.com"
                  className="w-full rounded border border-purple-900/50 bg-cyber-dark py-2 px-3 text-xs text-white placeholder-gray-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Địa chỉ giao hàng */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-[#a855f7] mb-1">
                  Địa chỉ chi tiết người nhận *
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Số nhà, tên đường, Phường/Xã, Quận/Huyện..."
                  className="w-full rounded border border-purple-900/50 bg-cyber-dark py-2 px-3 text-xs text-white placeholder-gray-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Phương thức thanh toán */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-cyan-400 mb-1">
                  Hình thức thanh toán
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  className="w-full rounded border border-purple-900/50 bg-cyber-dark py-2 px-3 text-xs text-white outline-none focus:border-cyan-400 cursor-pointer"
                >
                  <option value="COD">COD - Thanh toán tiền mặt khi nhận hàng</option>
                  <option value="TRANSFER">TRANSFER - Chuyển khoản qua ngân hàng chính thức</option>
                </select>
              </div>

              {errMessage && (
                <div className="rounded border border-rose-500/30 bg-rose-950/20 p-2.5 text-xs text-rose-300">
                  {errMessage}
                </div>
              )}
            </form>
          )}

          {/* Foot summary panel */}
          <div className="border-t border-purple-900/40 bg-cyber-gray/30 p-5 space-y-4">
            
            {/* Total calculation indicator */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-gray-500 uppercase">TỔNG CỘNG THANH TOÁN</span>
              <span className="text-lg font-black text-emerald-400">
                {totalCartValue.toLocaleString("vi-VN")} đ
              </span>
            </div>

            {/* Actions button */}
            {view === "cart" ? (
              /* If viewing items, trigger Checkout path */
              <button
                onClick={() => setView("checkout")}
                className="flex w-full items-center justify-center space-x-1.5 rounded bg-purple-600 hover:bg-cyan-400 hover:text-cyber-dark py-3 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-[0_0_10px_rgba(168,85,247,0.3)] cursor-pointer"
              >
                <Truck className="h-4 w-4" />
                <span>Tiến hành Thanh toán</span>
              </button>
            ) : (
              /* If checking out, trigger Checkout form submit */
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleCheckoutSubmit}
                  disabled={submitting}
                  className="flex w-full items-center justify-center space-x-1.5 rounded bg-emerald-500 hover:bg-emerald-400 px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-[0_0_10px_rgba(16,185,129,0.3)] disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{submitting ? "Đang xử lý đơn hàng..." : "🔥 XÁC NHẬN ĐẶT MUA"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView("cart")}
                  className="w-full text-center text-[10px] font-mono text-gray-500 uppercase hover:text-cyan-400 py-1 transition-colors cursor-pointer"
                >
                  Quay lại xem giỏ hàng
                </button>
              </div>
            )}
          </div>
        </>
      )}

    </div>
  );
}
