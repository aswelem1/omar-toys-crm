// ===================== STATUSES =====================
export const CONFIRMATION_STATUSES = [
  { value: "N/A",                            label: "لم يتم التأكيد",  bg: "#f1f5f9", text: "#64748b" },
  { value: "✓ تم التأكيد",                   label: "تم التأكيد",     bg: "#dcfce7", text: "#16a34a" },
  { value: "📦 طلب معبأ",                    label: "طلب معبأ",       bg: "#dbeafe", text: "#2563eb" },
  { value: "مغلق/لايرد- محاولة تانية",       label: "محاولة تانية",   bg: "#fef9c3", text: "#ca8a04" },
  { value: "لا يرد /مغلق",                   label: "لا يرد/مغلق",    bg: "#fee2e2", text: "#dc2626" },
  { value: "منتج ناقص",                      label: "منتج ناقص",      bg: "#ffedd5", text: "#ea580c" },
  { value: "اوردر مكرر",                     label: "اوردر مكرر",     bg: "#f3e8ff", text: "#9333ea" },
  { value: "العميل رفض التاكيد",             label: "رفض التأكيد",    bg: "#f1f5f9", text: "#475569" },
  { value: "بيانات العميل خاطئة",            label: "بيانات خاطئة",   bg: "#fce7f3", text: "#db2777" },
];

export const DELIVERY_STATUSES = [
  { value: "",          label: "غير محدد",      bg: "#f1f5f9", text: "#64748b" },
  { value: "pending",   label: "قيد الانتظار", bg: "#e0e7ff", text: "#4f46e5" },
  { value: "paid",      label: "تم التحصيل",   bg: "#dcfce7", text: "#16a34a" },
  { value: "cancelled", label: "ملغي",         bg: "#fee2e2", text: "#dc2626" },
];

export const USER_ROLES = [
  { value: "manager",    label: "مدير" },
  { value: "supervisor", label: "مشرف" },
  { value: "employee",   label: "موظف" },
];

// ===================== SETTINGS =====================
export const SETTINGS_KEY = "omar_toys_crm_settings";

export const DEFAULT_SETTINGS = {
  baseUrl: "https://script.google.com/macros/s/AKfycbzRrHM8-JfVqYkljJhts0GU4I4bjHXjp58XzFgDGOA9Ep5lYTJn8gWvruQWDmo1dDdYSg/exec",
  sourceSheetId: "",
  sourceSheetName: "Shopify92025",
  erpSheetId: "",
  erpOrdersAllSheet: "ERPordersAll",
  erpDeliveredSheet: "ERPordersDeliverd",
  disableAutoSync: false,
};

export function getSettings() {
  try {
    const s = localStorage.getItem(SETTINGS_KEY);
    if (s) return { ...DEFAULT_SETTINGS, ...JSON.parse(s) };
  } catch (e) {}
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(partial) {
  const updated = { ...getSettings(), ...partial };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
}
