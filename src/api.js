import { getSettings } from "./constants";

export async function apiCall(action, params = {}, method = "GET", body = null) {
  const settings = getSettings();
  if (!settings.baseUrl) throw new Error("لم يتم تحديد رابط API في الإعدادات");

  const url = new URL(settings.baseUrl);
  url.searchParams.set("action", action);

  // ERP params
  if (settings.erpSheetId)        url.searchParams.set("erpSheetId", settings.erpSheetId);
  if (settings.erpOrdersAllSheet) url.searchParams.set("erpOrdersAllSheet", settings.erpOrdersAllSheet);
  if (settings.erpDeliveredSheet) url.searchParams.set("erpDeliveredSheet", settings.erpDeliveredSheet);

  // Custom params
  Object.entries(params).forEach(([k, v]) => { if (v != null && v !== "") url.searchParams.set(k, String(v)); });

  const options = { method, redirect: "follow" };
  if (method === "POST" && body) {
    options.headers = { "Content-Type": "text/plain" };
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url.toString(), options);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "خطأ غير متوقع");
  return data;
}

// ---- Staff ----
export const fetchStaff        = ()     => apiCall("staff");
export const upsertStaff       = (s)    => apiCall("staff", {}, "POST", s);

// ---- Orders ----
export const fetchOrders       = (p={}) => apiCall("orders", p);
export const upsertOrder       = (o)    => apiCall("orders", {}, "POST", o);

// ---- Sync ----
export const syncSource        = ()     => {
  const s = getSettings();
  return apiCall("sync-source", { sourceId: s.sourceSheetId, sheetName: s.sourceSheetName });
};

// ---- Health ----
export const healthCheck       = ()     => apiCall("health");
