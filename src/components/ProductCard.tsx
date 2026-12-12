import { Plus, Server } from 'lucide-react';
import { useState } from 'react';
import type { ProductItem } from '../types/proforma';
import { toPersianDigits } from '../utils/formatters';

interface ProductCardProps {
  product: ProductItem;
  selectedQuantity: number;
  onAdd: (product: ProductItem) => void;
}

export function ProductCard({ product, selectedQuantity, onAdd }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const categoryLabel = product.categories[0] ?? 'تجهیزات شبکه';

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:border-slate-300">
      <div>
        <div className="aspect-[4/3] w-full overflow-hidden rounded-t-xl border-b border-slate-100 bg-slate-50">
          {product.image && !imgFailed ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain p-3"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-50 px-4 text-center text-slate-400">
              <Server className="h-9 w-9 text-slate-300" aria-hidden="true" />
              <span className="text-sm text-slate-500">تصویر محصول ثبت نشده است</span>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
            <span className="font-medium text-[#005A8D]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={product.inStock ? 'text-emerald-700' : 'text-amber-700'}>
              {product.inStock ? 'موجود' : 'استعلام موجودی'}
            </span>
          </div>

          <h3 className="mt-2 line-clamp-2 min-h-[3.25rem] text-lg font-semibold leading-snug text-slate-900">
            {product.name}
          </h3>

          {product.sku && (
            <p className="mt-1.5 truncate text-sm text-slate-500">
              <span>کد محصول: </span>
              <span dir="ltr" className="font-mono text-xs text-slate-700">
                {product.sku}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-1">
        <button
          type="button"
          onClick={() => onAdd(product)}
          aria-label={`افزودن ${product.name} به درخواست`}
          className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] whitespace-nowrap ${
            selectedQuantity > 0
              ? 'border-[#005A8D] bg-[#005A8D]/10 text-[#005A8D] hover:bg-[#005A8D] hover:text-white'
              : 'border-[#005A8D] bg-[#005A8D] text-white hover:bg-[#00466E]'
          }`}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {selectedQuantity > 0
              ? `افزودن مجدد (${toPersianDigits(selectedQuantity)} در لیست)`
              : 'افزودن به درخواست'}
          </span>
        </button>
      </div>
    </article>
  );
}
