import React from "react";
import { ShoppingCart, Search, Terminal, Cpu, Laptop, ShieldCheck, HelpCircle } from "lucide-react";
import { CartItem } from "../types";

interface PriceFilter {
  min: number;
  max: number;
}

interface NavbarProps {
  cart: CartItem[];
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onOpenAdmin: () => void;
}

export default function Navbar({
  cart,
  onOpenCart,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onOpenAdmin
}: NavbarProps) {
  const categories = [
    { id: "all", label: "TẤT CẢ", icon: <Terminal className="w-4 h-4 mr-1.5" /> },
    { id: "laptop", label: "LAPTOP GAMING", icon: <Laptop className="w-4 h-4 mr-1.5" /> },
    { id: "pc", label: "PC GAMING HS", icon: <Cpu className="w-4 h-4 mr-1.5" /> },
    { id: "gpu", label: "VGA (CARD ĐỒ HỌA)" },
    { id: "cpu", label: "CPU (VI XỬ LÝ)" },
    { id: "ram", label: "RAM" },
    { id: "ssd", label: "SSD" },
    { id: "mainboard", label: "MAIN" },
    { id: "psu", label: "PSU (NGUỒN)" },
    { id: "case", label: "VỎ CASE" },
    { id: "cooling", label: "TẢN NHIỆT" }
  ];

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-purple-900/30 bg-cyber-dark/85 backdrop-blur-md">
      {/* Upper bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => onCategoryChange("all")}>
          <div className="flex h-10 w-10 items-center justify-center rounded bg-gradient-to-br from-purple-600 to-cyan-400 p-0.5 shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <div className="flex h-full w-full items-center justify-center rounded-[3px] bg-cyber-dark">
              <span className="font-display text-xl font-extrabold tracking-wider text-cyan-400 select-none">HS</span>
            </div>
          </div>
          <div>
            <h1 className="font-display text-base font-black tracking-tight text-white sm:text-lg">
              HÙNG SỸ <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">GAMING</span>
            </h1>
            <p className="font-mono text-[9px] font-semibold text-gray-500 uppercase tracking-widest leading-none">
              PC & Laptop Store
            </p>
          </div>
        </div>

        {/* Search Input Bar - Desktop */}
        <div className="relative hidden max-w-md flex-1 px-8 md:block">
          <div className="pointer-events-none absolute inset-y-0 left-12 flex items-center pl-3">
            <Search className="h-4 w-4 text-purple-400" />
          </div>
          <input
            type="text"
            className="w-full rounded-md border border-purple-900/50 bg-cyber-gray/60 py-1.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 shadow-inner outline-none transition-all duration-200 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 font-sans"
            placeholder="Tìm kiếm máy tính, card, chip, tản nhiệt..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Admin Sync Cockpit Toggler */}
          <button
            onClick={onOpenAdmin}
            className="relative flex items-center space-x-1 border border-purple-500/30 hover:border-purple-400 bg-purple-950/20 hover:bg-purple-950/40 px-3 py-1.5 rounded text-xs text-purple-300 font-mono tracking-tight transition-all"
            title="Xem Nhật ký Gmail & Google Sheets Database"
          >
            <ShieldCheck className="h-4 w-4 text-purple-400" />
            <span className="hidden sm:inline">Admin Sync Panels</span>
          </button>

          {/* Cart Icon trigger */}
          <button
            onClick={onOpenCart}
            className="group relative flex h-10 w-10 items-center justify-center rounded-md border border-purple-900/40 bg-cyber-gray/40 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-all shadow-md"
          >
            <ShoppingCart className="h-5 w-5 transition-transform group-hover:scale-105" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 font-mono text-[10px] font-bold text-white shadow-lg ring-2 ring-cyber-dark animate-pulse">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Categories and Mobile Search Bar wrapper */}
      <div className="border-t border-purple-900/20 bg-cyber-dark/40 py-2.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile Search input */}
          <div className="relative mb-3.5 block md:hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-purple-400" />
            </div>
            <input
              type="text"
              className="w-full rounded-md border border-purple-900/50 bg-cyber-gray/60 py-2 pl-10 pr-4 text-xs text-white placeholder-gray-500 shadow-inner outline-none focus:border-cyan-400"
              placeholder="Tìm kiếm máy tính, linh kiện..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          {/* Horizontal category slider */}
          <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none select-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`flex shrink-0 items-center rounded-full px-4 py-1.5 text-[11px] font-display font-medium uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                      : "bg-cyber-gray/40 border border-purple-950/40 text-gray-400 hover:border-purple-600/50 hover:text-purple-300"
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
