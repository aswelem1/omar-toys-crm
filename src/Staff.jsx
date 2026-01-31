import { useState, useEffect, useCallback } from "react";
import { fetchStaff, upsertStaff } from "./api";
import { USER_ROLES } from "./constants";
import { Modal, Btn, Input, Select, Spinner } from "./ui";

// ---- Staff Form ----
function StaffForm({ staff, open, onClose, onSave }) {
  const isEdit = !!staff;
  const [form, setForm] = useState(staff || { role: "employee", is_active: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(staff || { role: "employee", is_active: true }); }, [staff]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.staff_id || !form.staff_name_ar) {
      alert("يجب إدخال الـ ID والاسم العربي");
      return;
    }
    setSaving(true);
    try {
      await upsertStaff(form);
      onSave && onSave(form);
      onClose();
    } catch (e) {
      alert("فشل الحفظ: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "تعديل موظف" : "موظف جديد"}>
      <Input label="ID الموظف" value={form.staff_id || ""} disabled={isEdit} onChange={e => set("staff_id", e.target.value)} placeholder="مثل: staff_01" />
      <Input label="الاسم العربي" value={form.staff_name_ar || ""} onChange={e => set("staff_name_ar", e.target.value)} />
      <Input label="الاسم الإنجليزي" value={form.staff_name_en || ""} onChange={e => set("staff_name_en", e.target.value)} />
      <Select label="الدور" options={USER_ROLES} value={form.role || "employee"} onChange={e => set("role", e.target.value)} />
      <Input label="الـ Aliases" value={form.aliases || ""} onChange={e => set("aliases", e.target.value)} placeholder="أسماء بديلة" />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#475569" }}>فعّال</label>
        <div
          onClick={() => set("is_active", !form.is_active)}
          style={{
            width: 44, height: 24, borderRadius: 12, cursor: "pointer", transition: "background 0.2s",
            background: form.is_active ? "#2563eb" : "#cbd5e1", position: "relative",
          }}
        >
          <div style={{
            width: 18, height: 18, borderRadius: "50%", background: "#fff",
            position: "absolute", top: 3, transition: "left 0.2s",
            left: form.is_active ? 23 : 3, boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          }} />
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 22 }}>
        <Btn variant="secondary" onClick={onClose}>إلغاء</Btn>
        <Btn onClick={handleSave} disabled={saving}>
          {saving ? <Spinner size={16} /> : "حفظ"}
        </Btn>
      </div>
    </Modal>
  );
}

// ---- Staff Page ----
export default function StaffPage() {
  const [staff, setStaff]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [editStaff, setEdit]  = useState(null);
  const [showNew, setShowNew] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchStaff();
      setStaff(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = (updated) => {
    setStaff(prev => {
      const idx = prev.findIndex(s => s.staff_id === updated.staff_id);
      if (idx >= 0) { const n = [...prev]; n[idx] = { ...n[idx], ...updated }; return n; }
      return [...prev, updated];
    });
  };

  const roleLabel = (role) => (USER_ROLES.find(r => r.value === role) || {}).label || role;

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>الموظفين</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" onClick={load} style={{ padding: "6px 14px", fontSize: 13 }}>↻ تحديث</Btn>
          <Btn onClick={() => setShowNew(true)} style={{ padding: "6px 14px", fontSize: 13 }}>+ موظف جديد</Btn>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ padding: 40, textAlign: "center" }}><Spinner size={30} /></div>
      ) : staff.length === 0 ? (
        <div style={{ background: "#fff", borderRadius: 10, padding: 40, textAlign: "center", color: "#94a3b8", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          لا توجد موظفين بعد
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {staff.map(s => (
            <div key={s.staff_id} onClick={() => setEdit(s)} style={{
              background: "#fff", borderRadius: 10, padding: "16px 20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.08)", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 16, transition: "all 0.15s",
              border: "1px solid #f1f5f9",
            }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 12px rgba(37,99,235,0.15)"; e.currentTarget.style.borderColor = "#dbeafe"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)"; e.currentTarget.style.borderColor = "#f1f5f9"; }}
            >
              {/* Avatar */}
              <div style={{
                width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700, flexShrink: 0,
                background: s.is_active ? "#dbeafe" : "#f1f5f9",
                color: s.is_active ? "#2563eb" : "#94a3b8",
              }}>
                {(s.staff_name_ar || "?")[0]}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: "#1e293b", fontSize: 15 }}>
                  {s.staff_name_ar}
                  {!s.is_active && <span style={{ fontSize: 11, color: "#ef4444", marginLeft: 8, fontWeight: 500 }}>(معطّل)</span>}
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  {s.staff_id} · {roleLabel(s.role)}
                  {s.staff_name_en ? ` · ${s.staff_name_en}` : ""}
                </div>
              </div>

              {/* Role badge */}
              <span style={{
                background: s.role === "manager" ? "#fef3c7" : s.role === "supervisor" ? "#dbeafe" : "#f1f5f9",
                color: s.role === "manager" ? "#d97706" : s.role === "supervisor" ? "#2563eb" : "#475569",
                padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              }}>
                {roleLabel(s.role)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <StaffForm staff={editStaff} open={!!editStaff} onClose={() => setEdit(null)} onSave={handleSave} />

      {/* New Modal */}
      <StaffForm staff={null} open={showNew} onClose={() => setShowNew(false)} onSave={(s) => { handleSave(s); setShowNew(false); }} />
    </div>
  );
}
