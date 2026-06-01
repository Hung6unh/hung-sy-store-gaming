import React from "react";
import { Zap, Eye, ShoppingCart, Award } from "lucide-react";
import { Product } from "../types";

interface ProductCardProps {
  key?: any;
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onSelect, onAddToCart }: ProductCardProps) {
  const discountRate = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Get benchmark string representation
  const benchmarkLabel = Object.keys(product.benchmark)[2] || "Hiệu năng";
  const benchmarkVal = product.benchmark[benchmarkLabel] || "9/10";

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg bg-cyber-gray/40 border border-purple-900/30 hover:border-cyan-400/80 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] transition-all duration-300">
      
      {/* Discount badge */}
      {discountRate > 0 && (
        <span className="absolute top-2.5 left-2.5 z-10 rounded bg-rose-500 px-2 py-0.5 text-[10px] font-mono font-extrabold text-white uppercase tracking-wider">
          -{discountRate}% OFF
        </span>
      )}

      {/* Stock warning */}
      {product.stock <= 5 && (
        <span className="absolute top-2.5 right-2.5 z-10 rounded bg-amber-500/90 px-2 py-0.5 text-[9px] font-mono font-bold text-cyber-dark uppercase">
          Chỉ còn {product.stock}
        </span>
      )}

      {/* Product Image placeholder container / vector styled */}
      <div 
        onClick={() => onSelect(product)}
        className="relative flex aspect-video w-full items-center justify-center bg-gradient-to-b from-purple-950/20 to-cyber-dark/80 p-6 overflow-hidden cursor-pointer"
      >
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:10px_10px]" />
        
        {/* Synthetic gaming vector fallback */}
        <div className="relative flex flex-col items-center justify-center transition-transform duration-300 group-hover:scale-105">
          <div className="mb-2.5 flex h-16 w-16 items-center justify-center rounded-full bg-purple-550/10 border border-purple-500/20 text-purple-400 group-hover:border-cyan-400 group-hover:text-cyan-400 transition-colors">
            {product.category === "laptop" ? (
              <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="12" rx="1" />
                <path d="M2 20h20M2 16h20" />
              </svg>
            ) : product.category === "pc" ? (
              <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="4" y="2" width="16" height="20" rx="2" />
                <path d="M9 6h6M9 10h6M9 14h6" />
                <circle cx="12" cy="18" r="1.5" />
              </svg>
            ) : (
              <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            )}
          </div>
          
          {/* Custom graphic details */}
          <span className="font-mono text-[8px] tracking-widest text-gray-500 uppercase">
            Hùng Sỹ Store Gear
          </span>
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-cyber-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button 
            onClick={() => onSelect(product)}
            className="flex items-center space-x-1.5 rounded-md bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-cyber-dark hover:bg-white transition-all shadow-lg"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Xem Chi Tiết</span>
          </button>
        </div>
      </div>

      {/* Info body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Brand/category tags */}
        <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
          <span>{product.brand}</span>
          <span className="text-gray-500">{product.category}</span>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onSelect(product)}
          className="mb-2 line-clamp-2 min-h-[36px] text-xs font-bold text-white hover:text-cyan-400 cursor-pointer tracking-tight transition-colors line-clamp-2"
        >
          {product.name}
        </h3>

        {/* Technical benchmark badge */}
        <div className="mb-3 flex items-center space-x-1 bg-purple-950/20 border border-purple-900/30 rounded px-2 py-1 text-[10px] font-mono text-purple-300">
          <Award className="h-3.5 w-3.5 text-purple-400 shrink-0" />
          <span className="text-gray-500 truncate">{benchmarkLabel}:</span>
          <span className="font-bold text-purple-300 truncate">{benchmarkVal}</span>
        </div>

        {/* Pricing & Add item section */}
        <div className="mt-auto flex items-end justify-between border-t border-purple-900/10 pt-3">
          <div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-sm font-black text-emerald-400">
                {product.price.toLocaleString("vi-VN")} đ
              </span>
            </div>
            {product.originalPrice && (
              <span className="font-mono text-[10px] text-gray-500 line-through">
                {product.originalPrice.toLocaleString("vi-VN")} đ
              </span>
            )}
          </div>

          <button
            onClick={() => onAddToCart(product)}
            className="flex h-8 w-8 items-center justify-center rounded bg-purple-600 text-white hover:bg-cyan-400 hover:text-cyber-dark transition-colors shadow-md shadow-purple-900/20 cursor-pointer"
            title="Thêm vào giỏ"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
