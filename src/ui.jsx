import { useState, useEffect } from "react";
import { CONFIRMATION_STATUSES, DELIVERY_STATUSES } from "./constants";

// ===================== MODAL =====================
export function Modal({ open, onClose, title, children, width = 560 }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16, backdropFilter: "blur(2px)",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#fff", borderRadius: 14, width: "100%", maxWidth: width,
        maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 48px rgba(0,0,0,0.2)",
        animation: "modalIn 0.2s ease-out",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px 8px" }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#1e293b" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "#94a3b8", lineHeight: 1, padding: "0 4px" }}>×</button>
        </div>
        <div style={{ padding: "8px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

// ===================== BADGE =====================
export function StatusBadge({ status, type = "confirmation" }) {
  const list = type === "confirmation" ? CONFIRMATION_STATUSES : DELIVERY_STATUSES;
  const item = list.find(s => s.value === status) || list[0];
  return (
    <span style={{
      display: "inline-block",
      background: item.bg, color: item.text,
      padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      whiteSpace: "nowrap",
    }}>
      {item.label}
    </span>
  );
}

// ===================== BUTTON =====================
export function Btn({ children, onClick, disabled, variant = "primary", style: ex, ...rest }) {
  const vars = {
    primary:   { bg: "#2563eb", color: "#fff",    hover: "#1d4ed8" },
    secondary: { bg: "#f1f5f9", color: "#334155", hover: "#e2e8f0" },
    danger:    { bg: "#dc2626", color: "#fff",    hover: "#b91c1c" },
    ghost:     { bg: "transparent", color: "#2563eb", hover: "#eff6ff" },
  };
  const v = vars[variant] || vars.primary;
  return (
    <button onClick={onClick} disabled={disabled} {...rest} style={{
      padding: "8px 18px", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
      background: v.bg, color: v.color, fontFamily: "inherit",
      transition: "all 0.15s", outline: "none",
      ...(ex || {}),
    }}>
      {children}
    </button>
  );
}

// ===================== INPUT =====================
export function Label({ children }) {
  return <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 5 }}>{children}</label>;
}

export function Input({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <Label>{label}</Label>}
      <input {...props} style={{
        width: "100%", padding: "9px 12px", border: `1px solid ${error ? "#ef4444" : "#e2e8f0"}`,
        borderRadius: 8, fontSize: 14, fontFamily: "inherit", outline: "none",
        background: props.disabled ? "#f8fafc" : "#fff", boxSizing: "border-box",
        transition: "border 0.15s",
      }} />
      {error && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ===================== SELECT =====================
export function Select({ label, options, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <Label>{label}</Label>}
      <select {...props} style={{
        width: "100%", padding: "9px 12px", border: "1px solid #e2e8f0", borderRadius: 8,
        fontSize: 14, fontFamily: "inherit", outline: "none", background: "#fff",
        boxSizing: "border-box", cursor: "pointer",
      }}>
        {options.map(o => <option key={String(o.value)} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ===================== SPINNER =====================
export function Spinner({ size = 22 }) {
  return (
    <div style={{
      width: size, height: size, border: `3px solid #e2e8f0`,
      borderTop: "3px solid #2563eb", borderRadius: "50%",
      animation: "spin 0.6s linear infinite", display: "inline-block",
    }} />
  );
}

// ===================== TOASTER =====================
export function Toaster({ toasts, dismiss }) {
  return (
    <div style={{
      position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
      zIndex: 2000, display: "flex", flexDirection: "column", gap: 8, pointerEvents: "none",
    }}>
      {toasts.map(t => (
        <div key={t.id} onClick={() => dismiss(t.id)} style={{
          background: t.type === "success" ? "#16a34a" : t.type === "error" ? "#dc2626" : "#2563eb",
          color: "#fff", padding: "10px 22px", borderRadius: 10, fontSize: 14, fontWeight: 500,
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)", pointerEvents: "auto", cursor: "pointer",
          animation: "toastIn 0.25s ease-out",
          whiteSpace: "nowrap",
        }}>
          {t.type === "success" ? "✓ " : t.type === "error" ? "✕ " : "ℹ "}
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ===================== TOAST HOOK =====================
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3200);
  };
  const dismiss = (id) => setToasts(p => p.filter(t => t.id !== id));
  return { toasts, toast: { success: m => add(m, "success"), error: m => add(m, "error"), info: m => add(m, "info") }, dismiss };
}

// ===================== GLOBAL STYLES (injected once) =====================
const STYLES = `
  @keyframes spin        { to { transform: rotate(360deg); } }
  @keyframes modalIn     { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes toastIn     { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn      { from { opacity:0; } to { opacity:1; } }
  input:focus, select:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
  button:hover:not(:disabled) { filter: brightness(1.08); }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
`;
let stylesInjected = false;
export function useGlobalStyles() {
  useEffect(() => {
    if (stylesInjected) return;
    const el = document.createElement("style");
    el.textContent = STYLES;
    document.head.appendChild(el);
    stylesInjected = true;
  }, []);
}
