import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { APP_CONFIG } from '../config/appConfig.js';

export function Navbar() {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#top"
          className="flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005A8D]"
          aria-label="صفحه درخواست پیش‌فاکتور خرید آی‌تی"
        >
          {!logoError ? (
            <img
              src={APP_CONFIG.LOGO_PATH}
              alt="لوگوی خرید آی‌تی"
              className="h-9 w-auto object-contain sm:h-10"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="font-display text-2xl text-[#005A8D] whitespace-nowrap">
              خرید آی‌تی
            </span>
          )}
        </a>

        <a
          href={APP_CONFIG.MAIN_SITE_URL}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 text-base font-medium text-slate-700 transition-colors hover:text-[#005A8D] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005A8D] whitespace-nowrap"
        >
          <span>بازگشت به سایت اصلی</span>
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
