import React, { useState } from "react";
import { X, Cpu, HardDrive, ShieldCheck, Award, Sparkles, ShoppingCart, RefreshCw, AlertTriangle } from "lucide-react";
import { Product } from "../types";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProductById?: (productId: string) => void;
}

export default function ProductModal({ product, onClose, onAddToCart, onSelectProductById }: ProductModalProps) {
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [errMessage, setErrMessage] = useState<string | null>(null);

  // Reset AI advisory reports upon switching active product references
  React.useEffect(() => {
    setAiReport(null);
    setLoadingAi(false);
    setErrMessage(null);
  }, [product.id]);

  // Trigger server-side AI evaluation endpoint
  const handleAskAi = async () => {
    setLoadingAi(true);
    setErrMessage(null);
    setAiReport(null);
    try {
      const response = await fetch("/api/ai/product-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id })
      });

      if (!response.ok) {
        throw new Error(`Server returned error status ${response.status}`);
      }

      const data = await response.ok ? await response.json() : null;
      if (data && data.analysis) {
        setAiReport(data.analysis);
      } else {
        throw new Error("Không nhận được phân tích từ AI.");
      }
    } catch (err: any) {
      console.error(err);
      setErrMessage(`Lỗi kết nối AI: ${err.message}. Nhưng đừng lo lắp ráp tại Hùng Sỹ Store luôn cực tốt!`);
    } finally {
      setLoadingAi(false);
    }
  };

  // Custom high-fidelity lightweight Markdown line builder to avoid heavy external markdown dependency issues
  const renderAiAnalysisText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2" />;

      // Header lines (starts with # or **)
      if (trimmed.startsWith("###") || trimmed.startsWith("####")) {
        const headerText = trimmed.replace(/^[#\s*]+|[#\s*]+$/g, "");
        return (
          <h4 key={idx} className="mt-3 mb-1 text-xs font-bold uppercase tracking-wider text-purple-300 font-display">
            {headerText}
          </h4>
        );
      }
      if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
        const headerText = trimmed.replace(/^[#\s*]+|[#\s*]+$/g, "");
        return (
          <h3 key={idx} className="mt-4 mb-2 text-sm font-black uppercase text-cyan-400 font-display border-b border-purple-900/30 pb-0.5">
            {headerText}
          </h3>
        );
      }

      // Check for bullet lists
      const isBullet = trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.startsWith("•");
      
      // Parse Bold text '**text**' or '__text__' within the line
      let contentNode: React.ReactNode = trimmed;
      if (trimmed.includes("**")) {
        const parts = trimmed.split("**");
        contentNode = parts.map((part, pIdx) => {
          if (pIdx % 2 === 1) {
            return <strong key={pIdx} className="font-extrabold text-white">{part}</strong>;
          }
          return part;
        });
      }

      // Check for mandatory Product link prefix or matching hungsystore product URL
      const productLinkMatch = trimmed.match(/https:\/\/hungsystore\.com\/product\/([a-zA-Z0-9\-_]+)/i);
      if (productLinkMatch) {
        const urlId = productLinkMatch[1];
        const cleanId = urlId.replace(/[*\_\)\.\,\s]+$/, "").trim();
        return (
          <div key={idx} className="my-4 rounded border border-cyan-400/30 bg-cyan-950/20 p-3 text-center">
            <button
              type="button"
              onClick={() => {
                if (onSelectProductById) {
                  onSelectProductById(cleanId);
                }
              }}
              className="inline-flex items-center space-x-1 font-mono text-xs font-black uppercase tracking-wider text-cyan-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>👉 Xem chi tiết sản phẩm {cleanId === product.id ? "" : `(Mã: ${cleanId.toUpperCase()})`}</span>
            </button>
          </div>
        );
      }

      return (
        <p key={idx} className={`text-xs text-gray-300 leading-relaxed font-sans ${isBullet ? "pl-4 relative before:content-['▪'] before:absolute before:left-0 before:text-cyan-400/80" : "mb-1.5"}`}>
          {isBullet ? (Array.isArray(contentNode) ? contentNode.slice(1) : (typeof contentNode === "string" ? contentNode.substring(1).trim() : contentNode)) : contentNode}
        </p>
      );
    });
  };

  const discountRate = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cyber-dark/85 backdrop-blur-sm overflow-y-auto">
      {/* Container Card */}
      <div className="relative w-full max-w-4xl rounded-lg border border-purple-900/50 bg-[#0b0e1b] shadow-2xl overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)] my-8">
        
        {/* Glow grid elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-950/20 via-transparent to-transparent pointer-events-none" />

        {/* Head Bar */}
        <div className="flex items-center justify-between border-b border-purple-900/40 px-6 py-4">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]" />
            <span className="font-mono text-[10px] tracking-widest text-[#a855f7] uppercase font-bold">
              Product Detailed Blueprint
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded bg-cyber-gray p-1.5 text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal scroll area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 max-h-[80vh] overflow-y-auto">
          {/* Left panel: Image description, Benchmarks, Specifications */}
          <div className="space-y-6">
            
            {/* Visual Header container */}
            <div className="relative flex aspect-video items-center justify-center rounded border border-purple-900/20 bg-cyber-dark/50">
              <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:10px_10px]" />
              
              <div className="flex flex-col items-center">
                <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-purple-900/20 border border-purple-500/10 text-cyan-400 shadow-md shadow-purple-900/30">
                  {product.category === "laptop" ? (
                    <Cpu className="h-10 w-10 animate-pulse" />
                  ) : (
                    <HardDrive className="h-10 w-10 animate-pulse" />
                  )}
                </div>
                <span className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">
                  HỒ SƠ KHẢO SÁT CHẤT LƯỢNG
                </span>
                <span className="font-display text-xs text-purple-400 uppercase font-black tracking-widest">
                  HÙNG SỸ STORE GEAR
                </span>
              </div>
            </div>

            {/* Specifications Details */}
            <div>
              <h4 className="mb-2.5 font-display text-xs font-black uppercase tracking-wider text-cyan-400">
                ⚙️ Thông số kỹ thuật
              </h4>
              <div className="overflow-hidden rounded border border-purple-900/20 bg-cyber-dark/30 font-sans text-xs">
                {Object.entries(product.specifications).map(([key, val], idx) => (
                  <div
                    key={key}
                    className={`flex items-center px-4 py-2 border-b border-purple-950/20 ${idx % 2 === 0 ? "bg-cyber-gray/20" : ""}`}
                  >
                    <span className="w-1/3 text-gray-400">{key}</span>
                    <span className="w-2/3 text-white font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Benchmark Section */}
            <div>
              <h4 className="mb-2.5 font-display text-xs font-black uppercase tracking-wider text-purple-400">
                📊 Chỉ số Benchmark thực tế
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(product.benchmark).map(([key, value]) => (
                  <div key={key} className="rounded border border-purple-900/20 bg-cyber-gray/40 p-2.5 font-mono">
                    <div className="text-[10px] text-gray-500 truncate">{key}</div>
                    <div className="text-xs font-bold text-cyan-400">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: Buying tools + Ask AI feature */}
          <div className="space-y-6 flex flex-col justify-between">
            <div>
              {/* Product title & Brand */}
              <div className="mb-2">
                <span className="rounded bg-purple-900/30 border border-purple-500/20 px-2 py-0.5 text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  {product.brand}
                </span>
                <h2 className="mt-1.5 font-display text-base sm:text-lg font-black text-white leading-tight">
                  {product.name}
                </h2>
              </div>

              {/* Pricing breakdown */}
              <div className="rounded bg-cyan-950/20 border border-cyan-400/10 p-4 mb-4">
                <div className="flex items-baseline space-x-2">
                  <span className="text-xl sm:text-2xl font-black text-emerald-400">
                    {product.price.toLocaleString("vi-VN")} đ
                  </span>
                  {product.originalPrice && (
                    <span className="font-mono text-xs text-gray-500 line-through">
                      {product.originalPrice.toLocaleString("vi-VN")} đ
                    </span>
                  )}
                </div>
                {discountRate > 0 && (
                  <p className="mt-1 font-mono text-[10px] text-rose-400 font-semibold uppercase">
                    Tiết kiệm được {(product.originalPrice! - product.price).toLocaleString("vi-VN")}đ ({discountRate}% Off) ngay hôm nay!
                  </p>
                )}
                <div className="mt-2.5 flex items-center space-x-1.5 text-[10px] text-gray-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>Bảo hành {product.specifications["Bảo hành"] || "24 tháng"} uy tín.</span>
                </div>
              </div>

              {/* Purchase button */}
              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="flex w-full items-center justify-center space-x-2 rounded bg-purple-600 hover:bg-cyan-400 hover:text-cyber-dark text-white py-3 text-xs font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Thêm Vào Giỏ Hàng</span>
              </button>
            </div>

            {/* AI Advisor Component Widget */}
            <div className="border border-purple-500/25 rounded-md bg-purple-950/10 p-4 relative overflow-hidden">
              {/* Scan decorative line */}
              {loadingAi && <div className="absolute inset-x-0 h-0.5 bg-cyan-400/80 shadow-[0_0_10px_#22d3ee] cyber-scanner-line" />}

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-cyan-400 shrink-0 animate-pulse" />
                  <h3 className="font-display text-xs font-black uppercase text-white tracking-wider">
                    Hệ thống Phân tích AI Hùng Sỹ Store
                  </h3>
                </div>
                
                {!loadingAi && (
                  <button
                    onClick={handleAskAi}
                    className="flex items-center space-x-1.5 rounded-full border border-purple-400/40 bg-purple-950/40 hover:bg-cyan-400 hover:text-cyber-dark hover:border-cyan-400 px-3 py-1 font-mono text-[10px] text-purple-300 tracking-tighter transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Làm mới AI</span>
                  </button>
                )}
              </div>

              {/* Action query state */}
              {!aiReport && !loadingAi && !errMessage && (
                <div className="text-center py-4">
                  <p className="text-[11px] text-gray-400 mb-3.5 leading-relaxed">
                    Yêu cầu AI phân tích chi tiết cấu hình sản phẩm {product.brand}, đánh giá hiệu năng gaming, so sánh với GearVN/Phong Vũ/TGDĐ, đưa ra ưu nhược điểm và nâng cấp tối ưu!
                  </p>
                  <button
                    onClick={handleAskAi}
                    className="inline-flex items-center space-x-2 rounded border border-cyan-400 bg-cyan-950/20 hover:bg-cyan-400 hover:text-cyber-dark px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-400 transition-all shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>👉 Hỏi AI về sản phẩm này</span>
                  </button>
                </div>
              )}

              {/* Loading indicator with Cyber styling */}
              {loadingAi && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="h-8 w-8 rounded-full border-t-2 border-b-2 border-cyan-400 animate-spin mb-3" />
                  <p className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase animate-pulse">
                    AI Đang phân tích dữ liệu so sánh, benchmark...
                  </p>
                </div>
              )}

              {/* Error fallback */}
              {errMessage && !loadingAi && (
                <div className="rounded border border-rose-500/30 bg-rose-950/20 p-3 flex space-x-2 text-rose-300">
                  <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
                  <p className="text-xs">{errMessage}</p>
                </div>
              )}

              {/* AI response content renderer */}
              {aiReport && !loadingAi && (
                <div className="max-h-[300px] overflow-y-auto pr-1 text-xs border border-purple-900/30 bg-cyber-dark/80 p-3.5 rounded font-mono">
                  {renderAiAnalysisText(aiReport)}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Modal footer information bar */}
        <div className="border-t border-purple-900/20 bg-cyber-dark/40 px-6 py-2.5 flex items-center justify-between text-[10px] text-gray-500 font-mono select-none">
          <span>HUNG SY PC STORE CLIENT SHELL</span>
          <span>SYSTEM CHOT DON AUTOMATION ACTIVE</span>
        </div>

      </div>
    </div>
  );
}
