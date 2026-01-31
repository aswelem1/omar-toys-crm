import { useState, useEffect, useCallback } from "react";
import { fetchStaff } from "./api";
import OrdersPage  from "./Orders";
import StaffPage   from "./Staff";
import SettingsPage from "./Settings";
import { Toaster, useToast } from "./ui";
import { useGlobalStyles } from "./ui";

// ===================== SIDEBAR NAV ITEMS =====================
const NAV = [
  { id: "orders",   label: "الطلبات",   icon: "📦" },
  { id: "staff",    label: "الموظفين",  icon: "👥" },
  { id: "settings", label: "الإعدادات", icon: "⚙️" },
];

// ===================== APP =====================
export default function App() {
  useGlobalStyles();
  const { toasts, toast, dismiss } = useToast();
  const [page, setPage]             = useState("orders");
  const [staff, setStaff]           = useState([]);
  const [menuOpen, setMenuOpen]     = useState(false);

  // Load staff once (shared across pages)
  const loadStaff = useCallback(async () => {
    try {
      const res = await fetchStaff();
      setStaff(res.data || []);
    } catch (e) {
      console.error("Staff load error:", e);
    }
  }, []);

  useEffect(() => { loadStaff(); }, [loadStaff]);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f0f4f8" }}>
      {/* Toast */}
      <Toaster toasts={toasts} dismiss={dismiss} />

      {/* Mobile overlay */}
      {menuOpen && (
        <div onClick={() => setMenuOpen(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 99,
        }} />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 230, background: "#fff", borderLeft: "1px solid #e2e8f0",
        display: "flex", flexDirection: "column", minHeight: "100vh", position: "sticky", top: 0,
        boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
        // Mobile: fixed overlay
        ...(typeof window !== "undefined" && window.innerWidth < 640 ? {
          position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 100,
          transform: menuOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.25s ease",
        } : {}),
      }}>
        {/* Logo */}
        <div style={{
          padding: "20px 18px", borderBottom: "1px solid #f1f5f9",
          background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
        }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" }}>
            🧸 Omar Toys
          </div>
          <div style={{ color: "#93c5fd", fontSize: 11, marginTop: 2 }}>CRM Lite</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => { setPage(n.id); setMenuOpen(false); }} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "10px 14px", border: "none", borderRadius: 8, cursor: "pointer",
              background: page === n.id ? "#eff6ff" : "transparent",
              color: page === n.id ? "#2563eb" : "#475569",
              fontWeight: page === n.id ? 700 : 500, fontSize: 14, fontFamily: "inherit",
              transition: "all 0.15s", textAlign: "right", marginBottom: 2,
            }}>
              <span style={{ fontSize: 18 }}>{n.icon}</span>
              {n.label}
              {page === n.id && <div style={{ marginRight: "auto", width: 3, height: 18, background: "#2563eb", borderRadius: 2 }} />}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: "12px 18px", borderTop: "1px solid #f1f5f9", fontSize: 11, color: "#94a3b8" }}>
          v1.0 · Omar Toys CRM
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar (mobile) */}
        <header style={{
          background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "10px 18px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 10,
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{
            background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#475569", padding: "2px 6px",
          }}>☰</button>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>
            {(NAV.find(n => n.id === page) || {}).icon} {(NAV.find(n => n.id === page) || {}).label}
          </span>
          <div style={{ width: 28 }} />
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
          {page === "orders"   && <OrdersPage  staff={staff} />}
          {page === "staff"    && <StaffPage   />}
          {page === "settings" && <SettingsPage toast={toast} />}
        </main>
      </div>
    </div>
  );
}
