import { APP_CONFIG } from '../config/appConfig.js';
import type { ProductCategory, ProductItem } from '../types/proforma';
import { stripHtmlAndDecode } from '../utils/formatters';

export type CatalogErrorKind = 'offline' | 'cors_or_network' | 'not_found' | 'server' | 'unknown';

export class CatalogFetchError extends Error {
  kind: CatalogErrorKind;
  statusCode?: number;

  constructor(message: string, kind: CatalogErrorKind, statusCode?: number) {
    super(message);
    this.name = 'CatalogFetchError';
    this.kind = kind;
    this.statusCode = statusCode;
  }
}

export interface FetchProductsParams {
  page?: number;
  perPage?: number;
  search?: string;
  categoryId?: number | null;
  signal?: AbortSignal;
}

export interface FetchProductsResult {
  products: ProductItem[];
  totalProducts: number;
  totalPages: number;
  currentPage: number;
}

interface RawWooImage {
  src?: string;
  thumbnail?: string;
}

interface RawWooCategory {
  id: number;
  name?: string;
  count?: number;
  parent?: number;
}

interface RawWooProduct {
  id: number;
  name?: string;
  sku?: string;
  images?: RawWooImage[];
  categories?: RawWooCategory[];
  short_description?: string;
  is_in_stock?: boolean;
}

function resolveStoreApiBase(): string {
  // Local Vite development and Vercel deployments use a same-origin rewrite.
  // This avoids browser CORS restrictions when requesting the WooCommerce API.
  // Static deployments on cPanel continue to call the public Store API directly.
  const isDev = Boolean(import.meta.env && import.meta.env.DEV);
  const isVercelDeployment =
    typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');

  return isDev || isVercelDeployment
    ? '/wc-store-proxy'
    : APP_CONFIG.WC_STORE_API_BASE;
}

function classifyFetchError(err: unknown): CatalogFetchError {
  if (err instanceof CatalogFetchError) return err;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return new CatalogFetchError(
      'اتصال اینترنت شما برقرار نیست. لطفاً اتصال شبکه را بررسی کرده و دوباره تلاش کنید.',
      'offline',
    );
  }

  if (err instanceof TypeError) {
    return new CatalogFetchError(
      'امکان دریافت اطلاعات از سرور فروشگاه خرید آی‌تی وجود ندارد. ممکن است محدودیت دسترسی شبکه یا تنظیمات CORS بین ساب‌دامین و سایت اصلی مانع ارتباط شده باشد.',
      'cors_or_network',
    );
  }

  return new CatalogFetchError(
    'خطای غیرمنتظره در ارتباط با فهرست محصولات رخ داد. لطفاً مجدداً تلاش کنید.',
    'unknown',
  );
}

/**
 * تبدیل محصول خام ووکامرس به مدل امن بدون هیچ‌گونه فیلد قیمت
 */
export function sanitizeWooProduct(raw: RawWooProduct): ProductItem {
  const imageSrc = raw.images?.[0]?.src || raw.images?.[0]?.thumbnail || '';
  const categories = Array.isArray(raw.categories)
    ? raw.categories.map((c) => stripHtmlAndDecode(c.name ?? '')).filter(Boolean)
    : [];

  return {
    id: raw.id,
    name: stripHtmlAndDecode(raw.name ?? 'محصول بدون نام'),
    sku: typeof raw.sku === 'string' ? raw.sku.trim() : '',
    image: imageSrc,
    categories,
    inStock: Boolean(raw.is_in_stock),
    shortDescription: stripHtmlAndDecode(raw.short_description ?? ''),
  };
}

export async function fetchStoreProducts({
  page = 1,
  perPage = APP_CONFIG.PRODUCTS_PER_PAGE,
  search = '',
  categoryId = null,
  signal,
}: FetchProductsParams): Promise<FetchProductsResult> {
  const base = resolveStoreApiBase();
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('per_page', String(perPage));

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }
  if (categoryId && categoryId > 0) {
    params.set('category', String(categoryId));
  }

  const url = `${base}/products?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      throw new CatalogFetchError(
        `سرور فروشگاه پاسخ نامعتبر برگرداند (کد ${response.status}).`,
        'server',
        response.status,
      );
    }

    const totalHeader = response.headers.get('X-WP-Total');
    const totalPagesHeader = response.headers.get('X-WP-TotalPages');
    const rawList = (await response.json()) as RawWooProduct[];

    const products = Array.isArray(rawList) ? rawList.map(sanitizeWooProduct) : [];
    const totalProducts = totalHeader ? Number.parseInt(totalHeader, 10) : products.length;
    const totalPages = totalPagesHeader ? Math.max(1, Number.parseInt(totalPagesHeader, 10)) : 1;

    return {
      products,
      totalProducts: Number.isFinite(totalProducts) ? totalProducts : products.length,
      totalPages: Number.isFinite(totalPages) ? totalPages : 1,
      currentPage: page,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw classifyFetchError(err);
  }
}

export async function fetchStoreCategories(signal?: AbortSignal): Promise<ProductCategory[]> {
  const base = resolveStoreApiBase();
  const url = `${base}/products/categories?per_page=100`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      throw new CatalogFetchError(
        `دریافت دسته‌بندی محصولات با خطا مواجه شد (کد ${response.status}).`,
        'server',
        response.status,
      );
    }

    const rawCategories = (await response.json()) as RawWooCategory[];
    if (!Array.isArray(rawCategories)) return [];

    return rawCategories
      .filter((c) => (c.count ?? 0) > 0)
      .map((c) => ({
        id: c.id,
        name: stripHtmlAndDecode(c.name ?? ''),
        count: c.count ?? 0,
        parent: c.parent ?? 0,
      }))
      .filter((c) => c.name.length > 0);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw classifyFetchError(err);
  }
}

export async function fetchStoreProductById(
  productId: number,
  signal?: AbortSignal,
): Promise<ProductItem> {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new CatalogFetchError('شناسه محصول معتبر نیست.', 'not_found', 400);
  }

  const base = resolveStoreApiBase();
  const url = `${base}/products/${productId}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (response.status === 404 || response.status === 400 || response.status === 403) {
      throw new CatalogFetchError(
        'محصول موردنظر در فروشگاه خرید آی‌تی یافت نشد، حذف شده است یا در حال حاضر منتشر نشده است.',
        'not_found',
        response.status,
      );
    }

    if (!response.ok) {
      throw new CatalogFetchError(
        `امکان دریافت اطلاعات محصول از فروشگاه وجود ندارد (کد ${response.status}).`,
        'server',
        response.status,
      );
    }

    const rawProduct = (await response.json()) as RawWooProduct;
    if (!rawProduct || typeof rawProduct.id !== 'number') {
      throw new CatalogFetchError(
        'اطلاعات دریافت‌شده برای این محصول معتبر نیست.',
        'not_found',
      );
    }

    return sanitizeWooProduct(rawProduct);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw classifyFetchError(err);
  }
}

