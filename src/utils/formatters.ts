const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * تبدیل ارقام فارسی و عربی به ارقام انگلیسی برای پردازش و اعتبارسنجی
 */
export function normalizeDigits(input: string): string {
  if (!input) return '';
  let result = String(input);
  for (let i = 0; i < 10; i++) {
    result = result.replaceAll(PERSIAN_DIGITS[i], String(i));
    result = result.replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return result;
}

/**
 * تبدیل ارقام انگلیسی به ارقام فارسی برای نمایش در رابط کاربری
 */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/**
 * نرمال‌سازی شماره موبایل ایران (پشتیبانی از ارقام فارسی و انگلیسی و پیش‌شماره +98 / 0098)
 */
export function normalizeIranMobile(raw: string): string | null {
  const cleaned = normalizeDigits(raw).replace(/[\s\-().]/g, '');
  if (/^09\d{9}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^9\d{9}$/.test(cleaned)) {
    return `0${cleaned}`;
  }
  if (/^\+989\d{9}$/.test(cleaned)) {
    return `0${cleaned.slice(3)}`;
  }
  if (/^00989\d{9}$/.test(cleaned)) {
    return `0${cleaned.slice(4)}`;
  }
  if (/^989\d{9}$/.test(cleaned)) {
    return `0${cleaned.slice(2)}`;
  }
  return null;
}

export function isValidIranMobile(raw: string): boolean {
  return normalizeIranMobile(raw) !== null;
}

/**
 * اعتبارسنجی شناسه ملی شرکت‌ها و سازمان‌ها (۱۱ رقم)
 */
export function isValidNationalId(raw: string): boolean {
  const digits = normalizeDigits(raw).replace(/\D/g, '');
  return /^\d{11}$/.test(digits);
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * پاک‌سازی ایمن متن‌های HTML دریافتی از API بدون رندر مستقیم HTML
 */
export function stripHtmlAndDecode(html: string): string {
  if (!html) return '';
  const withoutTags = html.replace(/<[^>]*>/g, ' ');
  return withoutTags
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#8211;', '–')
    .replaceAll('&#8212;', '—')
    .replaceAll('&zwnj;', '\u200c')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * تبدیل دقیق تاریخ میلادی به هجری شمسی (الگوریتم بدون وابستگی به ICU)
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export function formatShamsiDate(date: Date = new Date()): {
  year: string;
  monthName: string;
  day: string;
  numeric: string;
  full: string;
} {
  const [jy, jm, jd] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  const yearStr = String(jy);
  const monthStr = String(jm).padStart(2, '0');
  const dayStr = String(jd).padStart(2, '0');
  const monthName = JALALI_MONTHS[jm - 1] ?? '';

  return {
    year: yearStr,
    monthName,
    day: dayStr,
    numeric: toPersianDigits(`${yearStr}/${monthStr}/${dayStr}`),
    full: `${toPersianDigits(jd)} ${monthName} ${toPersianDigits(jy)}`,
  };
}
