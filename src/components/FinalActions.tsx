import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  MessageCircle,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  SALES_MANAGER_PHONE,
  SALES_MANAGER_WHATSAPP,
} from '../config/appConfig.js';
import type { RequestPayload } from '../types/proforma';
import { toPersianDigits } from '../utils/formatters';
import { generateProformaPdf } from '../utils/pdfGenerator';
import { buildFullRequestText } from '../utils/requestGenerator';
import { buildSmsMessage, buildSmsUri, detectMobileOs } from '../utils/smsGenerator';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsappGenerator';

interface FinalActionsProps {
  payload: RequestPayload;
  onBack: () => void;
  onResetAll: () => void;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function FinalActions({ payload, onBack, onResetAll }: FinalActionsProps) {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const [smsStatusMessage, setSmsStatusMessage] = useState<string | null>(null);
  const [smsShowManualFallback, setSmsShowManualFallback] = useState(false);

  const [whatsappMessageNotice, setWhatsappMessageNotice] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  const smsData = useMemo(() => buildSmsMessage(payload), [payload]);
  const fullRequestText = useMemo(() => buildFullRequestText(payload), [payload]);
  const whatsappText = useMemo(() => buildWhatsAppMessage(payload), [payload]);

  const smsManagerPhone = String(SALES_MANAGER_PHONE ?? '').trim();
  const whatsappManagerPhone = String(SALES_MANAGER_WHATSAPP ?? '').trim();

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    setPdfMessage(null);
    setPdfError(null);
    try {
      await generateProformaPdf(payload);
      setPdfMessage(`فایل PDF با نام ${payload.requestNumber}.pdf آماده و دانلود شد.`);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : 'تولید فایل PDF با خطا مواجه شد. لطفاً مجدداً تلاش کنید.',
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSendSms = () => {
    setSmsStatusMessage(null);

    if (!smsManagerPhone) {
      setSmsShowManualFallback(true);
      setSmsStatusMessage(
        'شماره مدیر فروش هنوز در تنظیمات مرکزی (src/config/appConfig.js) ثبت نشده است. متن پیامک آماده است و می‌توانید آن را کپی کنید.',
      );
      return;
    }

    const os = detectMobileOs();
    const uri = buildSmsUri(smsManagerPhone, smsData.message, os);

    // Trigger SMS app cleanly via hidden/programmatic link without navigating away from SPA
    const anchor = document.createElement('a');
    anchor.href = uri;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setSmsShowManualFallback(true);
    setSmsStatusMessage('برنامه پیامک باز شد. لطفاً پیام را بررسی و ارسال کنید.');
  };

  const handleSendWhatsApp = () => {
    setWhatsappMessageNotice(null);
    if (!whatsappManagerPhone) {
      setWhatsappMessageNotice(
        'شماره واتساپ مدیر فروش هنوز در فایل تنظیمات (src/config/appConfig.js) تکمیل نشده است. می‌توانید متن درخواست را کپی کرده و به شماره پشتیبانی ارسال نمایید.',
      );
      return;
    }

    const url = buildWhatsAppUrl(whatsappManagerPhone, whatsappText);
    if (!url) {
      setWhatsappMessageNotice('فرمت شماره واتساپ مدیر فروش در تنظیمات معتبر نیست.');
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setWhatsappMessageNotice(
      'صفحه واتساپ با متن آماده باز شد. لطفاً پیام را در واتساپ بررسی و ارسال نمایید.',
    );
  };

  const handleCopyRequest = async () => {
    const ok = await copyTextWithFallback(fullRequestText);
    if (ok) {
      setCopySuccess('متن درخواست با موفقیت کپی شد.');
      window.setTimeout(() => setCopySuccess(null), 4000);
    } else {
      setCopySuccess('مرورگر اجازه دسترسی به حافظه را نداد؛ لطفاً متن را به‌صورت دستی کپی کنید.');
    }
  };

  const handleCopySmsOnly = async () => {
    const ok = await copyTextWithFallback(smsData.message);
    if (ok) {
      setCopySuccess('متن پیامک با موفقیت کپی شد.');
      window.setTimeout(() => setCopySuccess(null), 4000);
    }
  };

  return (
    <section
      aria-labelledby="final-actions-heading"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      {/* Request ID Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#005A8D]/20 bg-[#005A8D]/[0.04] p-5">
        <div>
          <h2 id="final-actions-heading" className="font-display text-2xl text-slate-900 sm:text-3xl">
            دریافت خروجی و ارسال درخواست
          </h2>
          <p className="mt-1 text-base text-slate-600">
            این شماره موقت صرفاً برای پیگیری همین درخواست در فایل PDF و پیام ارسالی در مرورگر تولید
            شده است و در سرور ذخیره نمی‌شود.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left">
          <span className="block text-xs text-slate-500">شماره درخواست موقت</span>
          <span dir="ltr" className="font-mono text-base font-bold text-[#005A8D]">
            {payload.requestNumber}
          </span>
          <span className="mt-0.5 block text-xs text-slate-500">{payload.shamsiDate}</span>
        </div>
      </div>

      {/* Primary Action Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* PDF Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2.5 text-[#005A8D]">
              <FileText className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-display text-xl text-slate-900">فایل PDF درخواست پیش‌فاکتور</h3>
            </div>
            <p className="mt-2 text-base text-slate-600">
              شامل لوگوی خرید آی‌تی، مشخصات متقاضی، جدول اقلام انتخاب‌شده (بدون قیمت) و شماره پیگیری
              موقت.
            </p>
          </div>

          <div className="mt-4">
            <button
              type="button"
              disabled={pdfLoading}
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#005A8D] px-5 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#00466E] disabled:cursor-wait disabled:opacity-70"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{pdfLoading ? 'در حال آماده‌سازی فایل PDF...' : 'دانلود فایل PDF درخواست'}</span>
            </button>

            {pdfMessage && (
              <p role="status" className="mt-2.5 text-sm font-medium text-emerald-700">
                {pdfMessage}
              </p>
            )}
            {pdfError && (
              <p role="alert" className="mt-2.5 text-sm font-medium text-red-600">
                {pdfError}
              </p>
            )}
          </div>
        </div>

        {/* Copy Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2.5 text-slate-800">
              <Copy className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-display text-xl text-slate-900">کپی متن کامل درخواست</h3>
            </div>
            <p className="mt-2 text-base text-slate-600">
              کپی کامل جزئیات تجهیزات و مشخصات مشتری برای ارسال از طریق ایمیل یا سایر پیام‌رسان‌ها.
            </p>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleCopyRequest}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-2.5 text-lg font-semibold text-slate-900 transition-colors hover:bg-slate-100"
            >
              {copySuccess ? (
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>کپی متن درخواست</span>
            </button>

            {copySuccess && (
              <p role="status" className="mt-2.5 text-sm font-medium text-emerald-700">
                {copySuccess}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SMS & WhatsApp Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* SMS Panel */}
        <div className="rounded-xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#F48221]">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-display text-xl text-slate-900">
                ارسال پیش‌فاکتور از طریق پیامک
              </h3>
            </div>
            <span className="text-sm font-medium text-slate-500 tabular-nums">
              {toPersianDigits(smsData.charCount)} کاراکتر · {toPersianDigits(smsData.segments)} پیامک
            </span>
          </div>

          <p className="mt-2 text-base text-slate-600">
            با کلیک روی دکمه زیر، برنامه پیامک گوشی شما با متن آماده باز می‌شود. ارسال نهایی پس از
            تأیید و فشردن دکمه ارسال توسط خودتان انجام خواهد شد.
          </p>

          {smsData.isMultipart && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                توجه: به دلیل تعداد اقلام، متن پیامک طولانی است و در{' '}
                <strong>{toPersianDigits(smsData.segments)} پیامک</strong> ارسال خواهد شد.
              </span>
            </div>
          )}

          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
              {smsData.message}
            </pre>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleSendSms}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F48221] px-5 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#D96B0F]"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>ارسال پیش‌فاکتور از طریق پیامک</span>
            </button>
          </div>

          {smsStatusMessage && (
            <div
              role="status"
              className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800"
            >
              <p className="font-semibold">{smsStatusMessage}</p>
              {smsShowManualFallback && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                  <span className="text-xs text-slate-600">
                    شماره مقصد:{' '}
                    {smsManagerPhone ? (
                      <span dir="ltr" className="font-mono font-semibold text-slate-900">
                        {smsManagerPhone}
                      </span>
                    ) : (
                      <span className="font-semibold text-slate-900">تنظیم نشده</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySmsOnly}
                    className="cursor-pointer text-xs font-semibold text-[#005A8D] hover:underline"
                  >
                    کپی متن پیامک
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* WhatsApp Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2 text-emerald-700">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-display text-xl text-slate-900">
                ارسال درخواست از طریق واتساپ
              </h3>
            </div>
            <p className="mt-2 text-base text-slate-600">
              متن کامل و مرتب‌شده درخواست در کادر پیام واتساپ مدیر فروش قرار می‌گیرد تا پس از
              بررسی، آن را ارسال کنید.
            </p>
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
                {whatsappText}
              </pre>
            </div>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>ارسال درخواست از طریق واتساپ</span>
            </button>

            {whatsappMessageNotice && (
              <p
                role="status"
                className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800"
              >
                {whatsappMessageNotice}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>بازگشت به خلاصه درخواست</span>
        </button>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-5 py-2 text-base font-medium text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>پاک‌سازی و شروع درخواست جدید</span>
        </button>
      </div>
    </section>
  );
}
