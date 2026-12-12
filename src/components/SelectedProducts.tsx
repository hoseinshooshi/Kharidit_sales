import { ArrowLeft, Minus, PackageCheck, Plus, Server, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { SelectedProduct } from '../types/proforma';
import { toPersianDigits } from '../utils/formatters';
import { getTotalUnitsCount } from '../utils/requestGenerator';

interface SelectedProductsProps {
  items: SelectedProduct[];
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  continueHint?: string;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

function SelectedThumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
        <Server className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
    />
  );
}

export function SelectedProducts({
  items,
  onUpdateQuantity,
  onRemove,
  onContinue,
  continueLabel = 'ادامه به اطلاعات پروژه',
  continueDisabled = false,
  continueHint,
  secondaryActionLabel,
  onSecondaryAction,
}: SelectedProductsProps) {
  const totalUnits = getTotalUnitsCount(items);

  return (
    <aside
      aria-label="فهرست تجهیزات انتخاب‌شده"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:top-20"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-[#005A8D]" aria-hidden="true" />
          <h2 className="font-display text-xl text-slate-900">تجهیزات انتخاب‌شده</h2>
        </div>
        <span className="text-sm font-semibold text-[#005A8D] tabular-nums">
          {toPersianDigits(items.length)} کالا ({toPersianDigits(totalUnits)} عدد)
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-base text-slate-500">
            هنوز تجهیزاتی به فهرست درخواست اضافه نشده است.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            از کاتالوگ محصولات، تجهیزات موردنظر را انتخاب کنید.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-3 max-h-[420px] divide-y divide-slate-100 overflow-y-auto pl-1">
            {items.map((item) => (
              <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-start gap-3">
                  <SelectedThumbnail src={item.image} alt={item.name} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
                      {item.name}
                    </p>
                    {item.variationLabel && (
                      <p className="mt-0.5 text-xs text-slate-600">{item.variationLabel}</p>
                    )}
                    {item.sku && (
                      <p dir="ltr" className="mt-0.5 truncate text-right font-mono text-xs text-slate-500">
                        SKU: {item.sku}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`افزایش تعداد ${item.name}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:bg-slate-200/70 focus-visible:outline-2 focus-visible:outline-[#005A8D]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="min-w-[2.25rem] text-center text-base font-bold text-slate-900 tabular-nums"
                          aria-label={`تعداد ${item.name}`}
                        >
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity <= 1}
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`کاهش تعداد ${item.name}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#005A8D]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`حذف ${item.name} از درخواست`}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {secondaryActionLabel && onSecondaryAction && (
              <button
                type="button"
                disabled={continueDisabled}
                onClick={onSecondaryAction}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#005A8D] bg-white px-4 py-2 text-base font-semibold text-[#005A8D] transition-colors hover:bg-[#005A8D]/5 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{secondaryActionLabel}</span>
              </button>
            )}

            <button
              type="button"
              disabled={continueDisabled}
              onClick={onContinue}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F48221] px-4 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#D96B0F] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F48221] whitespace-nowrap"
            >
              <span>{continueLabel}</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {continueHint && (
              <p className="text-center text-xs text-slate-500">{continueHint}</p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
