import { ArrowLeft, ArrowRight, Edit3 } from 'lucide-react';
import type { RequestPayload } from '../types/proforma';
import { normalizeDigits, toPersianDigits } from '../utils/formatters';
import { getCustomerSummaryFields, getTotalUnitsCount } from '../utils/requestGenerator';

interface RequestSummaryProps {
  payload: RequestPayload;
  onEditStep: (step: number) => void;
  onConfirm: () => void;
}

export function RequestSummary({ payload, onEditStep, onConfirm }: RequestSummaryProps) {
  const summary = getCustomerSummaryFields(payload);
  const totalUnits = getTotalUnitsCount(payload.selectedProducts);
  const combinedNotes = [
    payload.projectInfo.notes,
    payload.customerType === 'b2p' ? payload.b2pInfo.notes : '',
  ]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' — ');

  return (
    <section
      aria-labelledby="summary-heading"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="border-b border-slate-100 pb-4">
        <h2 id="summary-heading" className="font-display text-2xl text-slate-900 sm:text-3xl">
          خلاصه نهایی درخواست پیش‌فاکتور
        </h2>
        <p className="mt-1 text-base text-slate-600">
          پیش از دریافت خروجی PDF یا ارسال به کارشناس فروش، تمام مشخصات و تجهیزات انتخاب‌شده را
          بازبینی کنید.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customer Details */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
            <h3 className="font-display text-xl text-slate-900">مشخصات مشتری</h3>
            <button
              type="button"
              onClick={() => onEditStep(4)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#005A8D] hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ویرایش</span>
            </button>
          </div>

          <dl className="mt-3 space-y-2 text-base">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">نوع مشتری:</dt>
              <dd className="font-semibold text-slate-900">{summary.typeLabel}</dd>
            </div>
            {payload.customerType === 'b2b' ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">نام شرکت / سازمان:</dt>
                  <dd className="font-semibold text-slate-900">{payload.b2bInfo.companyName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">شناسه ملی:</dt>
                  <dd dir="ltr" className="font-mono text-sm text-slate-900">
                    {normalizeDigits(payload.b2bInfo.nationalId)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">شخص رابط:</dt>
                  <dd className="text-slate-900">
                    {payload.b2bInfo.contactName}
                    {payload.b2bInfo.contactRole ? ` (${payload.b2bInfo.contactRole})` : ''}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">نوع فعالیت:</dt>
                  <dd className="text-slate-900">{payload.b2bInfo.activityType}</dd>
                </div>
                {payload.b2bInfo.economicCode && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">کد اقتصادی:</dt>
                    <dd dir="ltr" className="font-mono text-sm text-slate-900">
                      {normalizeDigits(payload.b2bInfo.economicCode)}
                    </dd>
                  </div>
                )}
              </>
            ) : (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">نام و نام خانوادگی:</dt>
                <dd className="font-semibold text-slate-900">{payload.b2pInfo.fullName}</dd>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">شماره موبایل:</dt>
              <dd dir="ltr" className="font-mono text-sm font-semibold text-slate-900">
                {summary.mobile}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">شهر:</dt>
              <dd className="text-slate-900">{summary.city}</dd>
            </div>

            {payload.customerType === 'b2p' && payload.b2pInfo.deliveryAddress && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">آدرس تحویل:</dt>
                <dd className="text-left text-slate-900">{payload.b2pInfo.deliveryAddress}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Project Details */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
            <h3 className="font-display text-xl text-slate-900">اطلاعات پروژه و توضیحات</h3>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#005A8D] hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ویرایش</span>
            </button>
          </div>

          <dl className="mt-3 space-y-2 text-base">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">عنوان پروژه:</dt>
              <dd className="text-slate-900">{payload.projectInfo.projectTitle || 'ثبت نشده'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">نوع پروژه:</dt>
              <dd className="text-slate-900">{payload.projectInfo.projectType || 'ثبت نشده'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">شهر محل اجرا:</dt>
              <dd className="text-slate-900">{payload.projectInfo.city || 'ثبت نشده'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">زمان‌بندی تأمین:</dt>
              <dd className="text-slate-900">
                {payload.projectInfo.requiredTimeframe || 'ثبت نشده'}
              </dd>
            </div>
            {combinedNotes && (
              <div className="border-t border-slate-200/70 pt-2">
                <dt className="text-slate-500">توضیحات تکمیلی:</dt>
                <dd className="mt-1 leading-relaxed text-slate-800">{combinedNotes}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Selected Equipment Table (NO PRICES) */}
      <div className="rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h3 className="font-display text-xl text-slate-900">
            اقلام انتخاب‌شده ({toPersianDigits(payload.selectedProducts.length)} ردیف · مجموع{' '}
            {toPersianDigits(totalUnits)} عدد)
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#005A8D] hover:underline"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ویرایش تجهیزات</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-base">
            <thead className="border-b border-slate-200 bg-white text-sm text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">ردیف</th>
                <th className="px-4 py-3 font-semibold">نام تجهیز / محصول</th>
                <th className="px-4 py-3 font-semibold">کد محصول (SKU)</th>
                <th className="px-4 py-3 text-center font-semibold">تعداد درخواستی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.selectedProducts.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-slate-500 tabular-nums">
                    {toPersianDigits(idx + 1)}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                  <td dir="ltr" className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                    {item.sku || '—'}
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-[#005A8D] tabular-nums">
                    {toPersianDigits(item.quantity)} عدد
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={() => onEditStep(4)}
          className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>ویرایش اطلاعات مشتری</span>
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[#F48221] px-7 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#D96B0F] whitespace-nowrap"
        >
          <span>تأیید و دریافت خروجی / ارسال</span>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
