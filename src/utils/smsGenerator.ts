import type { RequestPayload } from '../types/proforma';
import { getCustomerSummaryFields } from './requestGenerator';

export type MobileOS = 'ios' | 'android' | 'other';

export function detectMobileOs(userAgent?: string): MobileOS {
  const ua = (
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '')
  ).toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'other';
}

/**
 * محاسبه تعداد کاراکتر و تعداد پیامک فارسی (استاندارد یونیکد UCS-2: 70 کاراکتر تکی، 67 کاراکتر ترکیبی)
 */
export function calculateSmsStats(message: string): {
  charCount: number;
  segments: number;
  isMultipart: boolean;
} {
  const charCount = message.length;
  if (charCount === 0) {
    return { charCount: 0, segments: 0, isMultipart: false };
  }
  const hasUnicode = /[^\u0000-\u007F]/.test(message);
  const singleLimit = hasUnicode ? 70 : 160;
  const multiLimit = hasUnicode ? 67 : 153;

  if (charCount <= singleLimit) {
    return { charCount, segments: 1, isMultipart: false };
  }
  const segments = Math.ceil(charCount / multiLimit);
  return { charCount, segments, isMultipart: segments > 1 };
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(8, maxLen - 1)).trim()}…`;
}

export function buildSmsMessage(
  payload: RequestPayload,
  maxLengthThreshold: number = 460,
): {
  message: string;
  charCount: number;
  segments: number;
  isMultipart: boolean;
  wasCompacted: boolean;
} {
  const summary = getCustomerSummaryFields(payload);
  const shortType = payload.customerType === 'b2b' ? 'سازمانی' : 'شخصی';
  const contactLine =
    payload.customerType === 'b2b' && summary.contactPerson !== summary.displayName
      ? `${summary.displayName} (${summary.contactPerson})`
      : summary.displayName;

  const formatProducts = (nameLimit: number | null) =>
    payload.selectedProducts
      .map((item, idx) => {
        const name = nameLimit ? truncateText(item.name, nameLimit) : item.name;
        const sku = item.sku && !nameLimit ? ` (${item.sku})` : '';
        return `${idx + 1}- ${name}${sku} | تعداد: ${item.quantity}`;
      })
      .join('\n');

  const buildWithProducts = (productBlock: string) => {
    const lines = [
      'درخواست پیش‌فاکتور خرید آی‌تی',
      `شماره درخواست: ${payload.requestNumber}`,
      `نام مشتری: ${contactLine}`,
      `نوع مشتری: ${shortType}`,
      `شماره تماس: ${summary.mobile}`,
      'محصولات درخواستی:',
      productBlock,
    ];
    if (summary.city) {
      lines.push(`شهر: ${summary.city}`);
    }
    if (payload.projectInfo.projectTitle.trim()) {
      lines.push(`عنوان پروژه: ${truncateText(payload.projectInfo.projectTitle, 45)}`);
    }
    lines.push('لطفاً درخواست بررسی شود.');
    return lines.join('\n');
  };

  let message = buildWithProducts(formatProducts(null));
  let wasCompacted = false;

  if (message.length > maxLengthThreshold) {
    wasCompacted = true;
    message = buildWithProducts(formatProducts(36));
  }

  if (message.length > maxLengthThreshold + 180 && payload.selectedProducts.length > 5) {
    const visibleItems = payload.selectedProducts.slice(0, 5);
    const remaining = payload.selectedProducts.length - visibleItems.length;
    const compactBlock = [
      ...visibleItems.map(
        (item, idx) => `${idx + 1}- ${truncateText(item.name, 28)} | تعداد: ${item.quantity}`,
      ),
      `و ${remaining} قلم کالای دیگر (جزئیات کامل در PDF)`,
    ].join('\n');
    message = buildWithProducts(compactBlock);
    wasCompacted = true;
  }

  const stats = calculateSmsStats(message);
  return {
    message,
    ...stats,
    wasCompacted,
  };
}

/**
 * ساخت لینک استاندارد SMS URI با پشتیبانی از تفاوت سینتکس iOS و Android
 */
export function buildSmsUri(
  phone: string,
  message: string,
  os: MobileOS = detectMobileOs(),
): string {
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  const encodedBody = encodeURIComponent(message);
  if (os === 'ios') {
    return `sms:${cleanPhone}&body=${encodedBody}`;
  }
  return `sms:${cleanPhone}?body=${encodedBody}`;
}
