import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig.js';
import {
  CatalogFetchError,
  fetchStoreCategories,
  fetchStoreProducts,
} from '../services/woocommerce';
import type { ProductCategory, ProductItem, SelectedProduct } from '../types/proforma';
import { toPersianDigits } from '../utils/formatters';
import { getTotalUnitsCount } from '../utils/requestGenerator';
import { ProductCard } from './ProductCard';
import { SelectedProducts } from './SelectedProducts';

interface ProductCatalogProps {
  selectedProducts: SelectedProduct[];
  onAddProduct: (product: ProductItem) => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemoveProduct: (productId: number) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function ProductCatalog({
  selectedProducts,
  onAddProduct,
  onUpdateQuantity,
  onRemoveProduct,
  onBack,
  onContinue,
}: ProductCatalogProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [error, setError] = useState<CatalogFetchError | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const selectedPanelRef = useRef<HTMLDivElement | null>(null);

  // Debounce search input to prevent redundant API calls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Fetch categories once
  useEffect(() => {
    const controller = new AbortController();
    fetchStoreCategories(controller.signal)
      .then((cats) => {
        setCategories(cats);
        setCategoriesLoaded(true);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setCategoriesLoaded(true);
      });
    return () => controller.abort();
  }, [retryCounter]);

  // Fetch paginated products from WooCommerce Store API
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchStoreProducts({
      page,
      perPage: APP_CONFIG.PRODUCTS_PER_PAGE,
      search: debouncedSearch,
      categoryId: selectedCategoryId,
      signal: controller.signal,
    })
      .then((res) => {
        setProducts(res.products);
        setTotalProducts(res.totalProducts);
        setTotalPages(res.totalPages);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof CatalogFetchError) {
          setError(err);
        } else {
          setError(
            new CatalogFetchError(
              'خطا در دریافت لیست تجهیزات از فروشگاه خرید آی‌تی.',
              'unknown',
            ),
          );
        }
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [page, debouncedSearch, selectedCategoryId, retryCounter]);

  const quantityMap = useMemo(() => {
    const map = new Map<number, number>();
    selectedProducts.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [selectedProducts]);

  const handleCategoryChange = useCallback((catId: number | null) => {
    setSelectedCategoryId(catId);
    setPage(1);
  }, []);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategoryId(null);
    setPage(1);
  };

  const handleRetry = () => {
    setRetryCounter((c) => c + 1);
  };

  const scrollToSelectedPanel = () => {
    selectedPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalUnits = getTotalUnitsCount(selectedProducts);

  return (
    <section aria-labelledby="catalog-heading" className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="catalog-heading" className="font-display text-2xl text-slate-900 sm:text-3xl">
              انتخاب تجهیزات شبکه و زیرساخت
            </h2>
            <p className="mt-1 text-base text-slate-600">
              محصولات مستقیماً از کاتالوگ فروشگاه خرید آی‌تی بارگذاری می‌شوند. قیمت‌ها پس از بررسی توسط
              کارشناسان فروش اعلام می‌گردند.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#005A8D] whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>تغییر نوع مشتری</span>
          </button>
        </div>

        {/* Search + Category Select */}
        <div className="mt-5 grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <label htmlFor="product-search-input" className="sr-only">
              جست‌وجوی محصول بر اساس نام، برند، مدل یا کد SKU
            </label>
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="product-search-input"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="جست‌وجو بر اساس نام محصول، برند، مدل یا کد SKU..."
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-11 pl-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#005A8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="پاک کردن متن جست‌وجو"
                className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-5">
            <label htmlFor="category-select" className="sr-only">
              فیلتر بر اساس دسته‌بندی محصول
            </label>
            <select
              id="category-select"
              value={selectedCategoryId ?? ''}
              onChange={(e) =>
                handleCategoryChange(e.target.value ? Number(e.target.value) : null)
              }
              disabled={!categoriesLoaded && categories.length === 0}
              className="min-h-[48px] w-full cursor-pointer rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-base text-slate-900 focus:border-[#005A8D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
            >
              <option value="">همه دسته‌بندی‌های تجهیزات</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({toPersianDigits(cat.count)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Category Tabs */}
        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleCategoryChange(null)}
              className={`min-h-[38px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategoryId === null
                  ? 'bg-[#005A8D] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              همه محصولات
            </button>
            {categories.slice(0, 8).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-[38px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#005A8D] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Grid: Catalog + Selected List */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Product Grid */}
        <div className="lg:col-span-8">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-base font-medium text-slate-600">
                در حال دریافت فهرست تجهیزات از فروشگاه خرید آی‌تی...
              </p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-100/80"
                  />
                ))}
              </div>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-white p-8 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                {error.kind === 'offline' ? (
                  <WifiOff className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <h3 className="font-display mt-4 text-xl text-slate-900">
                {error.kind === 'offline'
                  ? 'قطع اتصال اینترنت'
                  : 'خطا در اتصال به کاتالوگ فروشگاه'}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-base text-slate-600">
                {error.message}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#005A8D] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#00466E]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>تلاش مجدد</span>
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <h3 className="font-display text-xl text-slate-900">محصولی یافت نشد</h3>
              <p className="mt-2 text-base text-slate-600">
                با عبارت جست‌وجو یا دسته‌بندی انتخاب‌شده تجهیزاتی پیدا نشد.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                <span>نمایش همه تجهیزات</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-slate-600">
                <span className="tabular-nums">
                  نمایش صفحه {toPersianDigits(page)} از {toPersianDigits(totalPages)} · مجموع{' '}
                  {toPersianDigits(totalProducts)} محصول
                </span>
                {(debouncedSearch || selectedCategoryId) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="cursor-pointer font-medium text-[#005A8D] hover:underline"
                  >
                    حذف فیلترها
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    selectedQuantity={quantityMap.get(product.id) ?? 0}
                    onAdd={onAddProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="صفحه‌بندی محصولات"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    <span>صفحه قبل</span>
                  </button>

                  <span className="text-base font-semibold text-slate-700 tabular-nums">
                    صفحه {toPersianDigits(page)} از {toPersianDigits(totalPages)}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <span>صفحه بعد</span>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>

        {/* Selected Products Panel */}
        <div ref={selectedPanelRef} className="lg:col-span-4">
          <SelectedProducts
            items={selectedProducts}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={onRemoveProduct}
            onContinue={onContinue}
          />
        </div>
      </div>

      {/* Compact Mobile Bottom Summary Bar (<= 15% mobile viewport height) */}
      {selectedProducts.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={scrollToSelectedPanel}
              className="text-right text-sm font-medium text-slate-700 underline-offset-4 hover:underline"
            >
              <span className="block font-bold text-slate-900 tabular-nums">
                {toPersianDigits(selectedProducts.length)} کالا ({toPersianDigits(totalUnits)} عدد)
              </span>
              <span className="text-xs text-[#005A8D]">مشاهده و ویرایش لیست</span>
            </button>

            <button
              type="button"
              onClick={onContinue}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#F48221] px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-[#D96B0F] whitespace-nowrap"
            >
              <span>ادامه درخواست</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
