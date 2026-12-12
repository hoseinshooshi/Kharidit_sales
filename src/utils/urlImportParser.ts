import type { UrlImportItem, UrlImportParseResult } from '../types/proforma';
import { normalizeDigits } from './formatters';

const IMPORT_PARAM_KEYS = [
  'product_id',
  'quantity',
  'variation_id',
  'items',
  'attributes',
];

function parsePositiveInt(raw: string | null): number | null {
  if (!raw) return null;
  const normalized = normalizeDigits(raw).trim();
  if (!/^\d+$/.test(normalized)) return null;
  const parsed = Number.parseInt(normalized, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function parseSafeQuantity(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return 1;
  const parsed = parsePositiveInt(raw);
  if (!parsed) return null;
  return Math.min(parsed, 10000);
}

/**
 * استخراج و اعتبارسنجی پارامترهای ورود محصول از URL
 * پشتیبانی از تک‌محصول (?product_id=123&quantity=2)، چندمحصول آینده (?items=123:2,456:1) و محصولات متغیر (variation_id)
 * هرگونه نام، تصویر، کد محصول یا قیمت در URL عمداً نادیده گرفته می‌شود.
 */
export function parseUrlProductImport(search: string): UrlImportParseResult {
  const params = new URLSearchParams(search);
  const rawItemsParam = params.get('items');
  const rawProductIds = params.getAll('product_id');
  const rawQuantities = params.getAll('quantity');
  const rawVariationIds = params.getAll('variation_id');

  const hasImportParams =
    rawItemsParam !== null ||
    rawProductIds.length > 0 ||
    params.has('variation_id');

  if (!hasImportParams) {
    return { hasImportParams: false, items: [], invalidReason: null };
  }

  const parsedItems: UrlImportItem[] = [];

  // Future multi-product format: ?items=123:2,456:1 or ?items=123:2:999 (productId:quantity:variationId)
  if (rawItemsParam !== null) {
    const tokens = rawItemsParam
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (tokens.length === 0) {
      return {
        hasImportParams: true,
        items: [],
        invalidReason: 'شناسه محصول در لینک ارسالی معتبر نیست.',
      };
    }

    for (const token of tokens) {
      const [idPart, qtyPart, varPart] = token.split(':');
      const productId = parsePositiveInt(idPart ?? null);
      const quantity = parseSafeQuantity(qtyPart ?? null);
      const variationId = varPart ? parsePositiveInt(varPart) ?? undefined : undefined;

      if (!productId || !quantity) {
        return {
          hasImportParams: true,
          items: [],
          invalidReason: 'فرمت شناسه یا تعداد محصول در لینک ارسالی معتبر نیست.',
        };
      }
      parsedItems.push({ productId, quantity, variationId });
    }
  }

  // Standard single (or repeated) ?product_id=123&quantity=1
  if (rawProductIds.length > 0) {
    for (let i = 0; i < rawProductIds.length; i++) {
      const productId = parsePositiveInt(rawProductIds[i]);
      const qtyRaw = rawQuantities[i] ?? (rawProductIds.length === 1 ? rawQuantities[0] ?? null : null);
      const quantity = parseSafeQuantity(qtyRaw);
      const varRaw = rawVariationIds[i] ?? null;
      const variationId = varRaw ? parsePositiveInt(varRaw) ?? undefined : undefined;

      if (!productId) {
        return {
          hasImportParams: true,
          items: [],
          invalidReason: 'شناسه محصول انتخاب‌شده در لینک ورود نامعتبر است.',
        };
      }
      if (!quantity) {
        return {
          hasImportParams: true,
          items: [],
          invalidReason: 'تعداد درخواستی محصول در لینک ورود معتبر نیست.',
        };
      }

      parsedItems.push({ productId, quantity, variationId });
    }
  } else if (rawItemsParam === null && params.has('variation_id')) {
    return {
      hasImportParams: true,
      items: [],
      invalidReason: 'شناسه محصول در لینک ورود مشخص نشده است.',
    };
  }

  // Deduplicate identical productId + variationId entries inside the URL itself
  const merged = new Map<string, UrlImportItem>();
  for (const item of parsedItems) {
    const key = `${item.productId}:${item.variationId ?? 0}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(10000, existing.quantity + item.quantity);
    } else {
      merged.set(key, { ...item });
    }
  }

  return {
    hasImportParams: true,
    items: Array.from(merged.values()),
    invalidReason: null,
  };
}

/**
 * حذف پارامترهای ورود محصول از URL پس از پردازش تا Refresh صفحه باعث افزودن تکراری نشود
 */
export function buildCleanSearchAfterImport(search: string): string {
  const params = new URLSearchParams(search);
  for (const key of IMPORT_PARAM_KEYS) {
    params.delete(key);
  }
  const str = params.toString();
  return str ? `?${str}` : '';
}
