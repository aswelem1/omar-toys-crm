import { useState, useEffect } from "react";
import { healthCheck, syncSource } from "./api";
import { getSettings, saveSettings } from "./constants";
import { Btn, Input, Spinner } from "./ui";

export default function SettingsPage({ toast }) {
  const [settings, setSettings] = useState(getSettings());
  const [healthStatus, setHealthStatus] = useState(null); // null | "ok" | "error"
  const [healthMsg, setHealthMsg]       = useState("");
  const [syncing, setSyncing]           = useState(false);
  const [syncMsg, setSyncMsg]           = useState("");
  const [checking, setChecking]         = useState(false);

  const set = (k, v) => setSettings(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    saveSettings(settings);
    toast.success("تم حفظ الإعدادات");
  };

  const handleHealthCheck = async () => {
    setChecking(true);
    setHealthMsg("");
    try {
      const res = await healthCheck();
      setHealthStatus("ok");
      setHealthMsg(res.status || "الاتصال شغال ✓");
      toast.success("الاتصال بالـ API شغال");
    } catch (e) {
      setHealthStatus("error");
      setHealthMsg(e.message);
      toast.error("فشل الاتصال: " + e.message);
    } finally {
      setChecking(false);
    }
  };

  const handleSync = async () => {
    if (!settings.sourceSheetId) {
      toast.error("يجب إدخال Source Sheet ID أولاً");
      return;
    }
    setSyncing(true);
    setSyncMsg("");
    try {
      const res = await syncSource();
      const d = res.data || res;
      setSyncMsg(`تمت المزامنة: ${d.synced || 0} طلب جديد`);
      toast.success(`تمت المزامنة: ${d.synced || 0} طلب جديد`);
    } catch (e) {
      setSyncMsg("فشل: " + e.message);
      toast.error("فشل المزامنة: " + e.message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.3s ease", maxWidth: 640 }}>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>الإعدادات</h2>

      {/* Section: API */}
      <div style={{ background: "#fff", borderRadius: 10, padding: 24, marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#334155", borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
          🔗 إعدادات API
        </h3>
        <Input label="رابط Google Apps Script" value={settings.baseUrl} onChange={e => set("baseUrl", e.target.value)} placeholder="https://script.google.com/macros/s/..." />

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Btn variant="secondary" onClick={handleHealthCheck} disabled={checking} style={{ padding: "7px 16px", fontSize: 13 }}>
            {checking ? <Spinner size={14} /> : "🔍 تحقق من الاتصال"}
          </Btn>
          {healthMsg && (
            <span style={{ fontSize: 13, color: healthStatus === "ok" ? "#16a34a" : "#dc2626", fontWeight: 500 }}>
              {healthMsg}
            </span>
          )}
        </div>
      </div>

      {/* Section: Source Sheet */}
      <div style={{ background: "#fff", borderRadius: 10, padding: 24, marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#334155", borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
          📄 Source Sheet (Shopify)
        </h3>
        <Input label="Source Sheet ID" value={settings.sourceSheetId} onChange={e => set("sourceSheetId", e.target.value)} placeholder="Google Sheet ID" />
        <Input label="اسم الـ Sheet" value={settings.sourceSheetName} onChange={e => set("sourceSheetName", e.target.value)} placeholder="Shopify92025" />

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Btn onClick={handleSync} disabled={syncing} style={{ padding: "7px 16px", fontSize: 13 }}>
            {syncing ? <Spinner size={14} /> : "🔄 مزامنة الطلبات"}
          </Btn>
          {syncMsg && (
            <span style={{ fontSize: 13, color: syncMsg.includes("فشل") ? "#dc2626" : "#16a34a", fontWeight: 500 }}>
              {syncMsg}
            </span>
          )}
        </div>
      </div>

      {/* Section: ERP */}
      <div style={{ background: "#fff", borderRadius: 10, padding: 24, marginBottom: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#334155", borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
          🏢 ERP Integration
        </h3>
        <Input label="ERP Spreadsheet ID" value={settings.erpSheetId} onChange={e => set("erpSheetId", e.target.value)} placeholder="Google Sheet ID" />
        <Input label="Orders All Sheet Name" value={settings.erpOrdersAllSheet} onChange={e => set("erpOrdersAllSheet", e.target.value)} placeholder="ERPordersAll" />
        <Input label="Delivered Sheet Name" value={settings.erpDeliveredSheet} onChange={e => set("erpDeliveredSheet", e.target.value)} placeholder="ERPordersDeliverd" />
      </div>

      {/* Save */}
      <Btn onClick={handleSave} style={{ width: "100%", padding: "10px", fontSize: 15 }}>💾 حفظ الإعدادات</Btn>
    </div>
  );
}
