import { ArrowLeft, ArrowRight, Building2, RefreshCw, User } from 'lucide-react';
import { useState } from 'react';
import type { B2BCustomerInfo, B2PCustomerInfo, CustomerType } from '../types/proforma';
import { validateB2BForm, validateB2PForm } from '../utils/requestGenerator';

interface CustomerFormProps {
  customerType: CustomerType;
  b2bInfo: B2BCustomerInfo;
  b2pInfo: B2PCustomerInfo;
  projectTitle: string;
  onProjectTitleChange: (title: string) => void;
  onChangeCustomerType: (nextType: CustomerType) => void;
  onChangeB2B: (next: B2BCustomerInfo) => void;
  onChangeB2P: (next: B2PCustomerInfo) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function CustomerForm({
  customerType,
  b2bInfo,
  b2pInfo,
  projectTitle,
  onProjectTitleChange,
  onChangeCustomerType,
  onChangeB2B,
  onChangeB2P,
  onBack,
  onContinue,
}: CustomerFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors =
      customerType === 'b2b' ? validateB2BForm(b2bInfo) : validateB2PForm(b2pInfo);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onContinue();
  };

  const handleSwitchType = () => {
    setErrors({});
    onChangeCustomerType(customerType === 'b2b' ? 'b2p' : 'b2b');
  };

  const inputClass = (fieldKey: string) =>
    `min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
      errors[fieldKey]
        ? 'border-red-500 focus:border-red-600 focus:ring-red-200'
        : 'border-slate-300 focus:border-[#005A8D] focus:ring-[#005A8D]/20'
    }`;

  return (
    <section
      aria-labelledby="customer-form-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#005A8D]">
            {customerType === 'b2b' ? (
              <Building2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <User className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {customerType === 'b2b'
                ? 'فرم اطلاعات مشتری سازمانی (B2B)'
                : 'فرم اطلاعات مشتری حقیقی / شخصی (B2P)'}
            </span>
          </div>
          <h2 id="customer-form-heading" className="font-display mt-1 text-2xl text-slate-900 sm:text-3xl">
            مشخصات ثبت درخواست پیش‌فاکتور
          </h2>
          <p className="mt-1 text-base text-slate-600">
            فیلدهای ستاره‌دار (*) الزامی هستند. شماره موبایل را با ارقام فارسی یا انگلیسی وارد
            کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSwitchType}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            تغییر به {customerType === 'b2b' ? 'مشتری شخصی (B2P)' : 'مشتری سازمانی (B2B)'}
          </span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {customerType === 'b2b' ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Required B2B fields */}
            <div>
              <label htmlFor="b2b-company" className="mb-1.5 block text-base font-semibold text-slate-800">
                نام شرکت یا سازمان <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-company"
                type="text"
                required
                value={b2bInfo.companyName}
                onChange={(e) => {
                  clearError('companyName');
                  onChangeB2B({ ...b2bInfo, companyName: e.target.value });
                }}
                placeholder="مثال: شرکت مهندسی شبکه پارس"
                className={inputClass('companyName')}
              />
              {errors.companyName && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.companyName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-national-id" className="mb-1.5 block text-base font-semibold text-slate-800">
                شناسه ملی (۱۱ رقم) <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-national-id"
                type="text"
                inputMode="numeric"
                dir="ltr"
                required
                value={b2bInfo.nationalId}
                onChange={(e) => {
                  clearError('nationalId');
                  onChangeB2B({ ...b2bInfo, nationalId: e.target.value });
                }}
                placeholder="10101234567"
                className={`${inputClass('nationalId')} text-left font-mono`}
              />
              {errors.nationalId && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.nationalId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-contact-name" className="mb-1.5 block text-base font-semibold text-slate-800">
                نام و نام خانوادگی شخص رابط <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-contact-name"
                type="text"
                required
                value={b2bInfo.contactName}
                onChange={(e) => {
                  clearError('contactName');
                  onChangeB2B({ ...b2bInfo, contactName: e.target.value });
                }}
                placeholder="مثال: مهندس علی رضایی"
                className={inputClass('contactName')}
              />
              {errors.contactName && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.contactName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-mobile" className="mb-1.5 block text-base font-semibold text-slate-800">
                شماره موبایل <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-mobile"
                type="tel"
                dir="ltr"
                required
                value={b2bInfo.mobile}
                onChange={(e) => {
                  clearError('mobile');
                  onChangeB2B({ ...b2bInfo, mobile: e.target.value });
                }}
                placeholder="09123456789"
                className={`${inputClass('mobile')} text-left font-mono`}
              />
              {errors.mobile && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.mobile}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-city" className="mb-1.5 block text-base font-semibold text-slate-800">
                شهر <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-city"
                type="text"
                required
                value={b2bInfo.city}
                onChange={(e) => {
                  clearError('city');
                  onChangeB2B({ ...b2bInfo, city: e.target.value });
                }}
                placeholder="مثال: تهران"
                className={inputClass('city')}
              />
              {errors.city && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-activity" className="mb-1.5 block text-base font-semibold text-slate-800">
                نوع فعالیت شرکت <span className="text-red-600">*</span>
              </label>
              <input
                id="b2b-activity"
                type="text"
                required
                value={b2bInfo.activityType}
                onChange={(e) => {
                  clearError('activityType');
                  onChangeB2B({ ...b2bInfo, activityType: e.target.value });
                }}
                placeholder="مثال: پیمانکار شبکه، بانک، دانشگاه، تولیدی..."
                className={inputClass('activityType')}
              />
              {errors.activityType && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.activityType}
                </p>
              )}
            </div>

            {/* Optional B2B fields */}
            <div className="sm:col-span-2 mt-2 border-t border-slate-100 pt-4">
              <p className="text-sm font-semibold text-slate-500">اطلاعات تکمیلی (اختیاری)</p>
            </div>

            <div>
              <label htmlFor="b2b-economic-code" className="mb-1.5 block text-base font-medium text-slate-700">
                کد اقتصادی
              </label>
              <input
                id="b2b-economic-code"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={b2bInfo.economicCode}
                onChange={(e) => {
                  clearError('economicCode');
                  onChangeB2B({ ...b2bInfo, economicCode: e.target.value });
                }}
                className={`${inputClass('economicCode')} text-left font-mono`}
              />
              {errors.economicCode && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.economicCode}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-role" className="mb-1.5 block text-base font-medium text-slate-700">
                سمت شخص رابط
              </label>
              <input
                id="b2b-role"
                type="text"
                value={b2bInfo.contactRole}
                onChange={(e) => onChangeB2B({ ...b2bInfo, contactRole: e.target.value })}
                placeholder="مثال: مدیر تدارکات / مدیر IT"
                className={inputClass('contactRole')}
              />
            </div>

            <div>
              <label htmlFor="b2b-department" className="mb-1.5 block text-base font-medium text-slate-700">
                واحد سازمانی
              </label>
              <input
                id="b2b-department"
                type="text"
                value={b2bInfo.department}
                onChange={(e) => onChangeB2B({ ...b2bInfo, department: e.target.value })}
                placeholder="مثال: واحد فناوری اطلاعات"
                className={inputClass('department')}
              />
            </div>

            <div>
              <label htmlFor="b2b-email" className="mb-1.5 block text-base font-medium text-slate-700">
                ایمیل سازمانی
              </label>
              <input
                id="b2b-email"
                type="email"
                dir="ltr"
                value={b2bInfo.email}
                onChange={(e) => {
                  clearError('email');
                  onChangeB2B({ ...b2bInfo, email: e.target.value });
                }}
                placeholder="name@company.ir"
                className={`${inputClass('email')} text-left`}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-website" className="mb-1.5 block text-base font-medium text-slate-700">
                وب‌سایت شرکت
              </label>
              <input
                id="b2b-website"
                type="url"
                dir="ltr"
                value={b2bInfo.website}
                onChange={(e) => {
                  clearError('website');
                  onChangeB2B({ ...b2bInfo, website: e.target.value });
                }}
                placeholder="https://company.ir"
                className={`${inputClass('website')} text-left`}
              />
              {errors.website && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.website}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2b-project-title" className="mb-1.5 block text-base font-medium text-slate-700">
                عنوان پروژه
              </label>
              <input
                id="b2b-project-title"
                type="text"
                value={projectTitle}
                onChange={(e) => onProjectTitleChange(e.target.value)}
                placeholder="عنوان پروژه (در صورت وجود)"
                className={inputClass('projectTitle')}
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="b2p-fullname" className="mb-1.5 block text-base font-semibold text-slate-800">
                نام و نام خانوادگی <span className="text-red-600">*</span>
              </label>
              <input
                id="b2p-fullname"
                type="text"
                required
                value={b2pInfo.fullName}
                onChange={(e) => {
                  clearError('fullName');
                  onChangeB2P({ ...b2pInfo, fullName: e.target.value });
                }}
                placeholder="مثال: حسین محمدی"
                className={inputClass('fullName')}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2p-mobile" className="mb-1.5 block text-base font-semibold text-slate-800">
                شماره موبایل <span className="text-red-600">*</span>
              </label>
              <input
                id="b2p-mobile"
                type="tel"
                dir="ltr"
                required
                value={b2pInfo.mobile}
                onChange={(e) => {
                  clearError('mobile');
                  onChangeB2P({ ...b2pInfo, mobile: e.target.value });
                }}
                placeholder="09123456789"
                className={`${inputClass('mobile')} text-left font-mono`}
              />
              {errors.mobile && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.mobile}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2p-city" className="mb-1.5 block text-base font-semibold text-slate-800">
                شهر <span className="text-red-600">*</span>
              </label>
              <input
                id="b2p-city"
                type="text"
                required
                value={b2pInfo.city}
                onChange={(e) => {
                  clearError('city');
                  onChangeB2P({ ...b2pInfo, city: e.target.value });
                }}
                placeholder="مثال: شیراز"
                className={inputClass('city')}
              />
              {errors.city && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="b2p-email" className="mb-1.5 block text-base font-medium text-slate-700">
                ایمیل (اختیاری)
              </label>
              <input
                id="b2p-email"
                type="email"
                dir="ltr"
                value={b2pInfo.email}
                onChange={(e) => {
                  clearError('email');
                  onChangeB2P({ ...b2pInfo, email: e.target.value });
                }}
                placeholder="example@email.com"
                className={`${inputClass('email')} text-left`}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="b2p-address" className="mb-1.5 block text-base font-medium text-slate-700">
                آدرس تحویل (اختیاری)
              </label>
              <input
                id="b2p-address"
                type="text"
                value={b2pInfo.deliveryAddress}
                onChange={(e) => onChangeB2P({ ...b2pInfo, deliveryAddress: e.target.value })}
                placeholder="نشانی دقیق جهت هماهنگی ارسال تجهیزات"
                className={inputClass('deliveryAddress')}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="b2p-notes" className="mb-1.5 block text-base font-medium text-slate-700">
                توضیحات تکمیلی (اختیاری)
              </label>
              <textarea
                id="b2p-notes"
                rows={3}
                value={b2pInfo.notes}
                onChange={(e) => onChangeB2P({ ...b2pInfo, notes: e.target.value })}
                placeholder="هرگونه توضیح تکمیلی برای کارشناس فروش..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#005A8D] focus:outline-none focus:ring-2 focus:ring-[#005A8D]/20"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به اطلاعات پروژه</span>
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#005A8D] px-6 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#00466E] whitespace-nowrap"
          >
            <span>بررسی نهایی درخواست</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
