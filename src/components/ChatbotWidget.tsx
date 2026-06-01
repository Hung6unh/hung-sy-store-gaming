import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Terminal, ShieldAlert, BadgeInfo } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatbotWidgetProps {
  onSelectProductById?: (productId: string) => void;
}

export default function ChatbotWidget({ onSelectProductById }: ChatbotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "👋 Xin chào game thủ! Tôi là Hùng Sỹ Store AI Sales Robot. Tôi có thể giúp bạn build PC cực mạnh theo ngân sách, chọn laptop gaming ROG/Alienware tối tân nhất hoặc so sánh hiệu năng của các dòng card RTX 4090/4080/4500. Hãy đặt câu hỏi!"
    }
  ]);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Suggested quick prompts
  const quickPrompts = [
    "Build PC gaming 20 triệu",
    "Tư vấn Laptop ASUS ROG tốt nhất",
    "So sánh RTX 4070 vs 4060 Ti",
    "Hùng Sỹ Store bảo hành ra sao"
  ];

  // Post chat prompt to Express backend AI controller
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    const userMsg: Message = { role: "user", content: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setSending(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages })
      });

      if (!response.ok) {
        throw new Error(`Server status returned ${response.status}`);
      }

      const data = await response.json();
      if (data && data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        throw new Error("Không nhận được phản hồi phù hợp từ AI.");
      }
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Xin lỗi, tôi tạm thời mất tín hiệu với máy chủ AI. (Thông điệp lỗi: ${err.message}). Nhưng hãy yên tâm, hệ thống lắp ráp linh kiện tại Hùng Sỹ Store luôn hoạt động hoàn hảo!`
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  // Inline small highlight renderer for specific product deep links in conversational replies
  const parseResponseLinks = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-1" />;

      const isBullet = trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.startsWith("•");

      // Check for deep links pattern
      const productLinkMatch = trimmed.match(/https:\/\/hungsystore\.com\/product\/([a-zA-Z0-9\-_]+)/i);
      if (productLinkMatch) {
        const prodId = productLinkMatch[1];
        // Clean product ID if it has trailing characters from markdown
        const cleanProdId = prodId.replace(/[*\_\)\.\,\s]+$/, "").trim();
        return (
          <div key={idx} className="my-2 rounded border border-cyan-400/20 bg-cyan-950/30 p-2 text-center">
            <span className="font-mono text-[9px] text-cyan-400 font-bold block uppercase mb-1">🔥 KHÁM PHÁ CHI TIẾT SẢN PHẨM</span>
            <span className="text-[10px] text-gray-300 font-bold tracking-tight block truncate mb-1.5">Mã sản phẩm: {cleanProdId.toUpperCase()}</span>
            <button
              type="button"
              onClick={() => {
                if (onSelectProductById) {
                  onSelectProductById(cleanProdId);
                }
              }}
              className="inline-block rounded bg-cyan-400 text-cyber-dark font-sans text-[10px] font-black px-2.5 py-1 uppercase hover:bg-white transition-colors cursor-pointer"
            >
              Xem ngay sản phẩm
            </button>
          </div>
        );
      }

      return (
        <p key={idx} className={`text-[11px] leading-relaxed text-gray-300 ${isBullet ? "pl-3.5 relative before:content-['•'] before:absolute before:left-1 before:text-purple-400" : "mb-1"}`}>
          {isBullet ? trimmed.substring(1).trim() : trimmed}
        </p>
      );
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      
      {/* 1. Chat Widget Trigger button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-cyan-400 text-white shadow-2xl hover:scale-105 transition-transform cursor-pointer shadow-cyan-400/20"
        >
          {/* Pulsing neon effect outer circle */}
          <div className="absolute inset-0 rounded-full bg-purple-600/30 animate-ping pointer-events-none" />
          <MessageSquare className="h-6 w-6 text-white" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
        </button>
      )}

      {/* 2. Floating styled Cyber Chatbox panel */}
      {isOpen && (
        <div className="relative flex h-[500px] w-80 sm:w-96 flex-col rounded-lg border border-purple-500/30 bg-[#090b16] shadow-2xl overflow-hidden shadow-purple-900/15">
          
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-purple-950/80 to-cyber-dark/80 px-4 py-3 border-b border-purple-900/30">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
              <div>
                <h3 className="font-display text-xs font-black text-white uppercase tracking-wider">
                  Trợ lý AI Hùng Sỹ Store
                </h3>
                <span className="font-mono text-[8px] text-cyan-400 tracking-widest block uppercase">
                  Connected via OpenAI / Gemini
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-cyber-dark p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive Logs Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-none bg-[#070913]/30">
            {messages.map((msg, idx) => {
              const isCust = msg.role === "user";
              return (
                <div key={idx} className={`flex ${isCust ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded px-3 py-2 text-xs leading-relaxed shadow-sm font-sans ${
                      isCust
                        ? "bg-purple-600 text-white font-medium"
                        : "bg-cyber-gray/60 border border-purple-950 text-gray-100 font-mono"
                    }`}
                  >
                    {isCust ? (
                      <p>{msg.content}</p>
                    ) : (
                      <div className="space-y-1">{parseResponseLinks(msg.content)}</div>
                    )}
                  </div>
                </div>
              );
            })}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-cyber-gray/40 border border-purple-950 rounded px-3.5 py-2 text-[10px] font-mono text-cyan-400 animate-pulse">
                  🤖 Robot đang phản hồi & chốt đơn máy tính...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts Chip Options */}
          {messages.length === 1 && (
            <div className="px-4 py-2 bg-cyber-dark/40 border-t border-purple-900/10">
              <span className="font-mono text-[9px] text-gray-500 block mb-1 uppercase uppercase-wider">Gợi ý câu hỏi nhanh:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSendMessage(prompt)}
                    className="rounded bg-cyber-gray border border-purple-900/40 hover:border-cyan-400 hover:text-cyan-400 px-2 py-1 text-[9px] text-gray-400 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Form panel */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-purple-900/40 bg-cyber-dark/80 flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi AI tư vấn build PC, so sánh..."
              className="flex-1 rounded border border-purple-900/50 bg-cyber-dark/60 py-2 px-3 text-xs text-white placeholder-gray-600 outline-none focus:border-cyan-400"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-purple-600 hover:bg-cyan-400 text-white hover:text-cyber-dark transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-3.h-3.5 w-3.5" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
