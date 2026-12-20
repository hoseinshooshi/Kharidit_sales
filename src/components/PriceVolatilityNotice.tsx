import { useEffect } from 'react';
import { ArrowLeft, PhoneCall, TrendingUp, X } from 'lucide-react';

interface PriceVolatilityNoticeProps {
  open: boolean;
  onClose: () => void;
  phone: string;
}

export function PriceVolatilityNotice({
  open,
  onClose,
  phone,
}: PriceVolatilityNoticeProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const telHref = `tel:${phone.replace(/[^\\d+]/g, '')}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-[3px]"
      dir="rtl"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="kharidit-price-notice-title"
        aria-describedby="kharidit-price-notice-description"
        className="relative w-full max-w-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_28px_90px_rgba(15,23,42,0.28)]"
      >
        <div className="h-1.5 bg-[#F48221]" />

        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F48221]/30 bg-[#FFF7ED] px-3 py-1.5 text-sm font-semibold text-[#A94E0A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F48221]" aria-hidden="true" />
              اطلاعیه مهم پیش از خرید
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنجره"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4E8] text-[#D96B0F]">
              <TrendingUp className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="font-display text-[27px] leading-[1.35] text-slate-900 sm:text-[31px]">
                پیش از خرید، قیمت روز را استعلام کنید
              </p>
              <p
                id="kharidit-price-notice-description"
                className="mt-3 text-[18px] leading-[1.85] text-slate-600 sm:text-[19px]"
              >
                با توجه به نوسانات نرخ ارز و تغییرات بازار تجهیزات IT، قیمت و موجودی محصولات ممکن است در بازه‌های کوتاه تغییر کند. برای اطمینان از قیمت و موجودی به‌روز، پیش از ثبت نهایی سفارش با واحد فروش تماس بگیرید.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#F48221]/25 bg-[#FFF9F2] px-4 py-3 text-[16px] leading-[1.7] text-slate-700">
            قیمت نهایی پس از استعلام موجودی و تأیید کارشناسان فروش اعلام می‌شود.
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
            <a
              href={telHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#005A8D] px-5 py-3 text-[18px] font-semibold text-white transition-colors hover:bg-[#00466E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D]"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              تماس با واحد فروش
              <span className="font-sans text-sm font-medium" dir="ltr">{phone}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[17px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D]"
            >
              متوجه شدم
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
