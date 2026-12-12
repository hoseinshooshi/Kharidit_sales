/**
 * تنظیمات مرکزی سامانه درخواست پیش‌فاکتور خرید آی‌تی
 * Central configuration for Kharidit Sales Proforma Request Portal.
 *
 * مالک محترم سایت:
 * لطفاً پیش از انتشار نهایی روی هاست، شماره موبایل و شماره واتساپ مدیر فروش را
 * در مقادیر زیر وارد نمایید (مثال: "09123456789" و "989123456789").
 */
export const SALES_MANAGER_PHONE = "";
export const SALES_MANAGER_WHATSAPP = "";

export const APP_CONFIG = {
  SALES_MANAGER_PHONE,
  SALES_MANAGER_WHATSAPP,
  MAIN_SITE_URL: "https://kharidit.com",
  SUBDOMAIN_URL: "https://sales.kharidit.com",
  WC_STORE_API_BASE: "https://kharidit.com/wp-json/wc/store/v1",
  LOGO_PATH: "./assets/aistudio/file_00000000bb0082468fe4e5f4f83dcad2_a14ce410.png",
  PRODUCTS_PER_PAGE: 12,
  STORAGE_KEY: "kharidit_proforma_draft_v1",
};
