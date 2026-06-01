import React, { useState, useEffect } from "react";
import { X, ShieldCheck, Database, MailCheck, FileSpreadsheet, RefreshCw, Layers } from "lucide-react";
import { SheetRow, EmailLog, Order } from "../types";

interface AdminPanelProps {
  onClose: () => void;
  orders: Order[];
}

export default function AdminPanel({ onClose, orders }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"sheets" | "emails">("sheets");
  const [sheetsRows, setSheetsRows] = useState<SheetRow[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch updated logs from server
  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/logs");
      if (response.ok) {
        const data = await response.json();
        setSheetsRows(data.sheets || []);
        setEmailLogs(data.emails || []);
      }
    } catch (err) {
      console.error("Failed to load audit cockpit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [orders]); // refetch when virtual order count updates

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cyber-dark/85 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl rounded-lg border border-purple-500/30 bg-[#0a0d1a] shadow-2xl overflow-hidden my-8 shadow-cyan-400/5">
        
        {/* Header bar */}
        <div className="flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-cyber-dark px-6 py-4 border-b border-purple-900/40">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="h-5 w-5 text-purple-400 animate-pulse" />
            <div>
              <h2 className="font-display text-sm font-black text-white uppercase tracking-wider">
                Hệ thống Quản trị & Đồng bộ AI Hùng Sỹ Store
              </h2>
              <span className="font-mono text-[9px] text-purple-400 uppercase tracking-widest block leading-none mt-0.5">
                Google Sheets Database Logs & Gmail SMTP Audit Trail
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={fetchLogs}
              disabled={loading}
              className="p-1 px-2.5 rounded bg-cyber-gray border border-purple-900/30 text-gray-400 hover:text-white hover:border-cyan-400 font-mono text-[10px] flex items-center space-x-1 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Đang tải..." : "Đọc lại"}</span>
            </button>
            <button
              onClick={onClose}
              className="rounded bg-cyber-gray p-1.5 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-purple-900/35 bg-cyber-dark/40 px-6">
          <button
            onClick={() => setActiveTab("sheets")}
            className={`flex items-center space-x-2 px-4 py-3 font-display text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
              activeTab === "sheets"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Google Sheets Database (Số hàng: {sheetsRows.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("emails")}
            className={`flex items-center space-x-2 px-4 py-3 font-display text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
              activeTab === "emails"
                ? "border-purple-400 text-purple-400"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            <MailCheck className="h-4 w-4" />
            <span>Gmail SMTP Logger (Gửi đi: {emailLogs.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto">
          {activeTab === "sheets" ? (
            /* Visual representation of Google Sheet Rows */
            <div className="space-y-4">
              <div className="rounded border border-cyan-500/20 bg-cyan-950/10 p-3.5 text-xs text-cyan-400 font-mono">
                💡 <strong className="font-extrabold uppercase">Google Sheet API Integration ACTIVE</strong>: Hệ thống ghi nhận mọi đơn hàng hoàn thành, lập tức tổng hợp thành dòng database đưa vào Google Sheet của Hùng Sỹ Store quản lý.
                Bạn có thể bổ sung <code className="bg-[#05060c] px-1.5 py-0.5 rounded text-white text-[10px]">GOOGLE_SHEET_ID</code> trong file <code className="bg-[#05060c] px-1.5 py-0.5 rounded text-white text-[10px]">.env</code> để đồng bộ dữ liệu vào trang tính thực tế của bạn!
              </div>

              {sheetsRows.length === 0 ? (
                <div className="text-center py-12 text-gray-500 font-mono text-xs">
                  Chưa có dòng dữ liệu nào được đồng bộ. Hãy đặt một đơn hàng trong giỏ hàng để cập nhật!
                </div>
              ) : (
                <div className="overflow-x-auto rounded border border-purple-900/30 bg-cyber-dark/40 font-mono text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-950/20 border-b border-purple-900/40 text-gray-400">
                        <th className="p-3 text-center w-12">Hàng #</th>
                        <th className="p-3">Khách hàng (Tên / SĐT)</th>
                        <th className="p-3">Email nhận</th>
                        <th className="p-3">Sản phẩm chi tiết mua</th>
                        <th className="p-3 text-right">Tổng tiền</th>
                        <th className="p-3 text-center">Thời gian đồng bộ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-950/20">
                      {sheetsRows.map((row) => (
                        <tr key={row.rowId} className="hover:bg-purple-950/10 transition-colors">
                          <td className="p-3 text-center text-cyan-400 font-bold">{row.rowId}</td>
                          <td className="p-3">
                            <div className="font-semibold text-white">{row.customerName}</div>
                            <div className="text-[10px] text-gray-500">{row.phone}</div>
                          </td>
                          <td className="p-3 text-gray-400">{row.email}</td>
                          <td className="p-3 text-gray-300 text-[11px] max-w-[200px] truncate" title={row.orderedItems}>
                            {row.orderedItems}
                          </td>
                          <td className="p-3 text-right text-emerald-400 font-bold">{row.totalAmount}</td>
                          <td className="p-3 text-center text-gray-500 text-[10px]">{row.timestamp}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            /* Visual representation of Mail Outbox simulator */
            <div className="space-y-4">
              <div className="rounded border border-purple-500/20 bg-purple-950/10 p-3.5 text-xs text-purple-300 font-mono">
                💡 <strong className="font-extrabold uppercase">Gmail SMTP Automator ACTIVE</strong>: Khi đơn hàng được xác nhận hoặc Admin nhận cảnh báo, Nodemailer sẽ đóng gói template HTML và gửi qua Gmail SMTP. 
                Khi chạy thử ở chế độ mặc định, email được giả lập cục bộ tuyệt đối an toàn. Chèn <code className="bg-[#05060c] px-1.5 py-0.5 rounded text-white text-[10px]">GMAIL_USER</code> và <code className="bg-[#05060c] px-1.5 py-0.5 rounded text-white text-[10px]">GMAIL_APP_PASSWORD</code> để chuyển phát thư thực tế về hộp thư của bạn!
              </div>

              {emailLogs.length === 0 ? (
                <div className="text-center py-12 text-gray-500 font-mono text-xs">
                  Chưa có email nào trong hộp thư đi. Hãy đặt thử hàng để kích hoạt gửi thư tự động!
                </div>
              ) : (
                <div className="space-y-4">
                  {emailLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded border border-purple-900/30 bg-cyber-dark/40 overflow-hidden font-mono text-xs"
                    >
                      {/* Meta segment info */}
                      <div className="flex items-center justify-between bg-purple-950/20 px-4 py-2.5 border-b border-purple-900/30 text-[10px]">
                        <div className="text-gray-400">
                          To: <span className="text-purple-300 font-bold">{log.to}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                            log.type === "ADMIN" ? "bg-rose-950 text-rose-330 border border-rose-500/20" : "bg-cyan-950 text-cyan-400 border border-cyan-500/20"
                          }`}>
                            {log.type}
                          </span>
                          <span className="text-gray-500">
                            {new Date(log.timestamp).toLocaleTimeString("vi-VN")}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                            log.status === "SENT" ? "bg-emerald-950 text-emerald-400" : "bg-blue-950 text-blue-300"
                          }`}>
                            {log.status === "SENT" ? "Real Gmail SMTP SENT" : "SYSTEM SIMULATED"}
                          </span>
                        </div>
                      </div>

                      {/* Subject */}
                      <div className="px-4 py-2 font-bold text-white border-b border-purple-950/10 text-xs">
                        Subject: {log.subject}
                      </div>

                      {/* Display rendered HTML frame preview safely */}
                      <div className="p-4 bg-cyber-dark max-h-[140px] overflow-y-auto">
                        <div
                          className="bg-purple-950/5 rounded p-2 text-[10px] text-gray-400 overflow-x-auto leading-relaxed border border-purple-950/10"
                          dangerouslySetInnerHTML={{ __html: log.body }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-purple-900/20 bg-cyber-dark/40 px-6 py-3 flex items-center justify-between text-[10px] text-gray-500 font-mono select-none">
          <span>HỘP KỸ THUẬT QUẢN TRỊ TRUYỀN TẢI ĐỒNG BỘ</span>
          <span>ADMINISTRATIVE TERMINAL</span>
        </div>

      </div>
    </div>
  );
}
