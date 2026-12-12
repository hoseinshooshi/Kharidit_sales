import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ProjectInfo } from '../types/proforma';

interface ProjectInformationProps {
  projectInfo: ProjectInfo;
  onChange: (next: ProjectInfo) => void;
  onBack: () => void;
  onContinue: () => void;
}

const PROJECT_TYPES = [
  'راه‌اندازی شبکه سازمانی',
  'تجهیز و توسعه دیتاسنتر',
  'لینک وایرلس و شبکه بی‌سیم',
  'ارتقای سرور و ذخیره‌سازی',
  'تأمین تجهیزات اداری و شعب',
  'پروژه پیمانکاری / مناقصه',
  'سایر پروژه‌ها',
];

const SUPPLY_TIMEFRAMES = [
  'فوری (کمتر از ۱ هفته)',
  'کوتاه‌مدت (۱ تا ۲ هفته)',
  'میان‌مدت (۲ تا ۴ هفته)',
  'برنامه‌ریزی و برآورد بودجه',
];

export function ProjectInformation({
  projectInfo,
  onChange,
  onBack,
  onContinue,
}: ProjectInformationProps) {
  const updateField = <K extends keyof ProjectInfo>(field: K, value: ProjectInfo[K]) => {
    onChange({ ...projectInfo, [field]: value });
  };

  return (
    <section
      aria-labelledby="project-info-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="mb-6">
        <h2 id="project-info-heading" className="font-display text-2xl text-slate-900 sm:text-3xl">
          اطلاعات تکمیلی پروژه
        </h2>
        <p className="mt-1.5 text-lg text-slate-600">
          تکمیل این بخش اختیاری است، اما به کارشناسان فروش کمک می‌کند پیشنهاد فنی و زمان‌بندی
          دقیق‌تری ارائه دهند.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onContinue();
        }}
        className="grid gap-5 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="project-title" className="mb-1.5 block text-base font-semibold text-slate-800">
            عنوان پروژه (اختیاری)
          </label>
          <input
            id="project-title"
            type="text"
            value={projectInfo.projectTitle}
            onChange={(e) => updateField('projectTitle', e.target.value)}
            placeholder="مثال: تجهیز اتاق سرور شعبه مرکزی"
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
          />
        </div>

        <div>
          <label htmlFor="project-type" className="mb-1.5 block text-base font-semibold text-slate-800">
            نوع پروژه
          </label>
          <select
            id="project-type"
            value={projectInfo.projectType}
            onChange={(e) => updateField('projectType', e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
          >
            <option value="">انتخاب نوع پروژه...</option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="project-city" className="mb-1.5 block text-base font-semibold text-slate-800">
            شهر محل اجرای پروژه
          </label>
          <input
            id="project-city"
            type="text"
            value={projectInfo.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="مثال: تهران، اصفهان، مشهد"
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
          />
        </div>

        <div>
          <label
            htmlFor="project-timeframe"
            className="mb-1.5 block text-base font-semibold text-slate-800"
          >
            زمان موردنیاز برای تأمین تجهیزات
          </label>
          <select
            id="project-timeframe"
            value={projectInfo.requiredTimeframe}
            onChange={(e) => updateField('requiredTimeframe', e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
          >
            <option value="">انتخاب بازه زمانی...</option>
            {SUPPLY_TIMEFRAMES.map((tf) => (
              <option key={tf} value={tf}>
                {tf}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="project-notes" className="mb-1.5 block text-base font-semibold text-slate-800">
            توضیحات تکمیلی و نیازهای اختصاصی
          </label>
          <textarea
            id="project-notes"
            rows={4}
            value={projectInfo.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="اگر نیاز به گارانتی مشخص، ماژول SFP سازگار، کانفیگ اولیه یا شرایط تحویل خاصی دارید بنویسید..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 sm:col-span-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به تجهیزات</span>
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#005A8D] px-6 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#00466E] whitespace-nowrap"
          >
            <span>ادامه به اطلاعات مشتری</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
