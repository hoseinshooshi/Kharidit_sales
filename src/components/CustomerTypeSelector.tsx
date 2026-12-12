import { ArrowLeft, Building2, CheckCircle2, User } from 'lucide-react';
import type { CustomerType } from '../types/proforma';

interface CustomerTypeSelectorProps {
  customerType: CustomerType | null;
  onSelect: (type: CustomerType) => void;
  onContinue: () => void;
}

export function CustomerTypeSelector({
  customerType,
  onSelect,
  onContinue,
}: CustomerTypeSelectorProps) {
  return (
    <section
      aria-labelledby="customer-type-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="mb-6">
        <h2 id="customer-type-heading" className="font-display text-2xl text-slate-900 sm:text-3xl">
          انتخاب نوع مشتری
        </h2>
        <p className="mt-1.5 text-lg text-slate-600">
          مشخص کنید درخواست پیش‌فاکتور برای یک مجموعه سازمانی است یا خرید شخصی. امکان تغییر این
          انتخاب تا پیش از ارسال درخواست وجود دارد.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelect('b2b')}
          aria-pressed={customerType === 'b2b'}
          className={`group flex cursor-pointer flex-col items-start rounded-xl border p-5 text-right transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] sm:p-6 ${
            customerType === 'b2b'
              ? 'border-[#005A8D] bg-[#005A8D]/[0.04] ring-1 ring-[#005A8D]'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                  customerType === 'b2b'
                    ? 'bg-[#005A8D] text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                }`}
              >
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-display block text-xl text-slate-900">
                  مشتری سازمانی (B2B)
                </span>
                <span className="text-sm text-slate-500">حقوقی، شرکتی و پروژه‌ای</span>
              </div>
            </div>
            {customerType === 'b2b' && (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[#005A8D]" aria-hidden="true" />
            )}
          </div>

          <p className="mt-4 text-base leading-relaxed text-slate-600">
            مناسب شرکت‌ها، سازمان‌ها، ارگان‌ها، پیمانکاران و پروژه‌های زیرساختی با نیاز به ثبت
            شناسه ملی و اطلاعات حقوقی.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelect('b2p')}
          aria-pressed={customerType === 'b2p'}
          className={`group flex cursor-pointer flex-col items-start rounded-xl border p-5 text-right transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] sm:p-6 ${
            customerType === 'b2p'
              ? 'border-[#005A8D] bg-[#005A8D]/[0.04] ring-1 ring-[#005A8D]'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                  customerType === 'b2p'
                    ? 'bg-[#005A8D] text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                }`}
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-display block text-xl text-slate-900">
                  مشتری شخصی (B2P)
                </span>
                <span className="text-sm text-slate-500">حقیقی و خریدهای شخصی</span>
              </div>
            </div>
            {customerType === 'b2p' && (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[#005A8D]" aria-hidden="true" />
            )}
          </div>

          <p className="mt-4 text-base leading-relaxed text-slate-600">
            مناسب افراد حقیقی و خریدهای شخصی با فرم کوتاه و سریع شامل نام، شماره تماس و شهر.
          </p>
        </button>
      </div>

      <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-5">
        <button
          type="button"
          disabled={!customerType}
          onClick={onContinue}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#005A8D] px-6 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#00466E] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] whitespace-nowrap"
        >
          <span>ادامه و انتخاب تجهیزات</span>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
