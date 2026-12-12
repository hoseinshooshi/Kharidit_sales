import { ArrowDown, FileText, PhoneCall, ShieldCheck } from 'lucide-react';

interface HeroProps {
  onStartRequest: () => void;
}

export function Hero({ onStartRequest }: HeroProps) {
  return (
    <section
      id="top"
      className="border-b border-slate-200 bg-white py-10 sm:py-14"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          <h1 className="font-display text-3xl leading-snug text-slate-900 sm:text-4xl lg:text-[2.65rem] [text-wrap:balance]">
            درخواست پیش‌فاکتور تجهیزات شبکه و زیرساخت
          </h1>

          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-slate-600 [text-wrap:balance]">
            تجهیزات موردنیاز خود را انتخاب کنید و درخواست تأمین و پیش‌فاکتور را برای
            کارشناسان فروش خرید آی‌تی ارسال کنید.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartRequest}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#005A8D] px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-[#00466E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] whitespace-nowrap"
            >
              <span>شروع ثبت درخواست</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="text-base text-slate-600">
              ثبت درخواست کاملاً رایگان است · اعلام قیمت نهایی پس از بررسی کارشناسان فروش
            </span>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h2 className="font-display text-xl text-slate-900">
              فرآیند استعلام و صدور پیش‌فاکتور
            </h2>
            <ul className="mt-4 space-y-3 text-base text-slate-700">
              <li className="flex items-start gap-2.5">
                <FileText className="mt-1 h-4 w-4 shrink-0 text-[#005A8D]" aria-hidden="true" />
                <span>انتخاب مستقیم تجهیزات از کاتالوگ به‌روز فروشگاه خرید آی‌تی</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-[#F48221]" aria-hidden="true" />
                <span>دریافت فایل PDF رسمی درخواست پیش‌فاکتور بدون نیاز به ثبت‌نام</span>
              </li>
              <li className="flex items-start gap-2.5">
                <PhoneCall className="mt-1 h-4 w-4 shrink-0 text-[#005A8D]" aria-hidden="true" />
                <span>تماس کارشناسان فروش برای هماهنگی، موجودی و اعلام قیمت نهایی</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
