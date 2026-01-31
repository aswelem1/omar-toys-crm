import { useState, useEffect, useCallback } from "react";
import { fetchOrders, upsertOrder } from "./api";
import { CONFIRMATION_STATUSES, DELIVERY_STATUSES } from "./constants";
import { Modal, StatusBadge, Btn, Input, Select, Spinner } from "./ui";

// ---- Edit Dialog ----
function OrderEditDialog({ order, staff, open, onClose, onSave }) {
  const [form, setForm] = useState(order || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(order || {}); }, [order]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.order_id) return;
    setSaving(true);
    try {
      await upsertOrder({
        ...form,
        confirmation_status: form.confirmation_status || "N/A",
      });
      onSave && onSave(form);
      onClose();
    } catch (e) {
      alert("فشل الحفظ: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const staffOptions = [
    { value: "", label: "-- اختر موظف --" },
    ...(staff || []).map(s => ({ value: s.staff_id, label: s.staff_name_ar || s.staff_id })),
  ];

  return (
    <Modal open={open} onClose={onClose} title={order ? "تعديل الطلب" : "طلب جديد"}>
      <Input label="رقم الطلب" value={form.order_id || ""} disabled={!!order} onChange={e => set("order_id", e.target.value)} />
      <Input label="اسم العميل" value={form.customer_name || ""} onChange={e => set("customer_name", e.target.value)} />
      <Input label="الهاتف" value={form.phone || ""} type="tel" onChange={e => set("phone", e.target.value)} style={{ direction: "ltr", textAlign: "right" }} />
      <Input label="العنوان" value={form.address || ""} onChange={e => set("address", e.target.value)} />
      <Input label="قيمة الطلب" value={form.order_value || ""} type="number" onChange={e => set("order_value", Number(e.target.value))} />
      <Input label="رقم الفاتورة" value={form.invoice_number || ""} onChange={e => set("invoice_number", e.target.value)} />
      <Select label="الموظف المعيَّن" options={staffOptions} value={form.assigned_staff_id || ""} onChange={e => set("assigned_staff_id", e.target.value)} />
      <Select label="حالة التأكيد" options={CONFIRMATION_STATUSES} value={form.confirmation_status || "N/A"} onChange={e => set("confirmation_status", e.target.value)} />
      <Input label="ملاحظات" value={form.notes || ""} onChange={e => set("notes", e.target.value)} />

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
        <Btn variant="secondary" onClick={onClose}>إلغاء</Btn>
        <Btn onClick={handleSave} disabled={saving}>
          {saving ? <Spinner size={16} /> : "حفظ"}
        </Btn>
      </div>
    </Modal>
  );
}

// ---- Orders Page ----
export default function OrdersPage({ staff }) {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatus] = useState("");
  const [staffFilter, setStaffF]  = useState("");
  const [editOrder, setEditOrder] = useState(null);
  const [showNew, setShowNew]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchOrders();
      setOrders(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Client-side filtering
  const filtered = orders.filter(o => {
    if (search) {
      const q = search.toLowerCase();
      const text = `${o.order_id} ${o.customer_name} ${o.phone} ${o.invoice_number} ${o.notes}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    if (statusFilter && o.confirmation_status !== statusFilter) return false;
    if (staffFilter && o.assigned_staff_id !== staffFilter) return false;
    return true;
  });

  const handleSave = (updated) => {
    setOrders(prev => {
      const idx = prev.findIndex(o => o.order_id === updated.order_id);
      if (idx >= 0) { const n = [...prev]; n[idx] = { ...n[idx], ...updated }; return n; }
      return [updated, ...prev];
    });
  };

  const staffOptions = [
    { value: "", label: "كل الموظفين" },
    ...(staff || []).map(s => ({ value: s.staff_id, label: s.staff_name_ar || s.staff_id })),
  ];

  // Stats row
  const total      = orders.length;
  const confirmed  = orders.filter(o => o.confirmation_status === "✓ تم التأكيد").length;
  const pending    = orders.filter(o => o.confirmation_status === "N/A").length;
  const packed     = orders.filter(o => o.confirmation_status === "📦 طلب معبأ").length;

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>الطلبات</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" onClick={load} style={{ padding: "6px 14px", fontSize: 13 }}>↻ تحديث</Btn>
          <Btn onClick={() => setShowNew(true)} style={{ padding: "6px 14px", fontSize: 13 }}>+ طلب جديد</Btn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "كل الطلبات", value: total,      color: "#2563eb" },
          { label: "مؤكدة",       value: confirmed,  color: "#16a34a" },
          { label: "معبأة",       value: packed,     color: "#7c3aed" },
          { label: "انتظار",      value: pending,    color: "#ca8a04" },
        ].map(s => (
          <div key={s.label} style={{
            background: "#fff", borderRadius: 10, padding: "14px 16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)", borderLeft: `4px solid ${s.color}`,
          }}>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, marginTop: 2 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{
        background: "#fff", borderRadius: 10, padding: "14px 18px", marginBottom: 18,
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end",
      }}>
        <div style={{ flex: "1 1 180px", minWidth: 140 }}>
          <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>بحث</label>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="رقم طلب, اسم, موبايل..."
            style={{
              width: "100%", padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 7,
              fontSize: 13, fontFamily: "inherit", outline: "none", marginTop: 4, boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ flex: "1 1 160px", minWidth: 130 }}>
          <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>حالة التأكيد</label>
          <select value={statusFilter} onChange={e => setStatus(e.target.value)}
            style={{ width: "100%", padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 7, fontSize: 13, fontFamily: "inherit", outline: "none", marginTop: 4, background: "#fff" }}>
            <option value="">كل الحالات</option>
            {CONFIRMATION_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div style={{ flex: "1 1 160px", minWidth: 130 }}>
          <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>الموظف</label>
          <select value={staffFilter} onChange={e => setStaffF(e.target.value)}
            style={{ width: "100%", padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 7, fontSize: 13, fontFamily: "inherit", outline: "none", marginTop: 4, background: "#fff" }}>
            {staffOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        {(search || statusFilter || staffFilter) && (
          <Btn variant="ghost" onClick={() => { setSearch(""); setStatus(""); setStaffF(""); }} style={{ padding: "7px 12px", fontSize: 12 }}>
            ✕ إلغاء الفلتر
          </Btn>
        )}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center" }}><Spinner size={30} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 15 }}>لا توجد طلبات</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  {["رقم الطلب","العميل","الهاتف","القيمة","الموظف","الحالة","التسليم","الفاتورة"].map(h => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600, color: "#475569", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((o, i) => {
                  const staffName = (staff || []).find(s => s.staff_id === o.assigned_staff_id)?.staff_name_ar || o.assigned_staff_id || "—";
                  return (
                    <tr key={o.order_id} onClick={() => setEditOrder(o)} style={{
                      borderBottom: "1px solid #f1f5f9", cursor: "pointer",
                      background: i % 2 === 0 ? "#fff" : "#fafbfc",
                      transition: "background 0.15s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "#eff6ff"}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#fafbfc"}
                    >
                      <td style={{ padding: "10px 12px", fontWeight: 600, color: "#2563eb", whiteSpace: "nowrap" }}>{o.order_id}</td>
                      <td style={{ padding: "10px 12px", color: "#334155" }}>{o.customer_name}</td>
                      <td style={{ padding: "10px 12px", color: "#64748b", direction: "ltr", textAlign: "right" }}>{o.phone}</td>
                      <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1e293b" }}>{Number(o.order_value).toLocaleString("ar-EG")} ج.م</td>
                      <td style={{ padding: "10px 12px", color: "#475569" }}>{staffName}</td>
                      <td style={{ padding: "10px 12px" }}><StatusBadge status={o.confirmation_status} type="confirmation" /></td>
                      <td style={{ padding: "10px 12px" }}><StatusBadge status={o.delivery_status || ""} type="delivery" /></td>
                      <td style={{ padding: "10px 12px", color: "#64748b", fontSize: 12 }}>{o.invoice_number || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 12, marginTop: 12 }}>
        عرض {filtered.length} من {total} طلب
      </p>

      {/* Edit Modal */}
      <OrderEditDialog
        order={editOrder}
        staff={staff}
        open={!!editOrder}
        onClose={() => setEditOrder(null)}
        onSave={handleSave}
      />

      {/* New Order Modal */}
      <OrderEditDialog
        order={{ order_id: "", confirmation_status: "N/A" }}
        staff={staff}
        open={showNew}
        onClose={() => setShowNew(false)}
        onSave={(o) => { handleSave(o); setShowNew(false); }}
      />
    </div>
  );
}
