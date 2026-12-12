import type {
  B2BCustomerInfo,
  B2PCustomerInfo,
  ProductItem,
  RequestPayload,
  SelectedProduct,
} from '../types/proforma';
import {
  formatShamsiDate,
  isValidEmail,
  isValidIranMobile,
  isValidNationalId,
  isValidUrl,
  normalizeDigits,
  normalizeIranMobile,
  toPersianDigits,
} from './formatters';

export function generateTempRequestNumber(date: Date = new Date(), randomOverride?: number): string {
  const { year } = formatShamsiDate(date);
  const rand =
    typeof randomOverride === 'number'
      ? Math.floor(randomOverride)
      : Math.floor(100000 + Math.random() * 900000);
  const suffix = String(Math.abs(rand) % 1000000).padStart(6, '0');
  return `KH-REQ-${year}-${suffix}`;
}

export function addOrIncrementProduct(
  list: SelectedProduct[],
  product: ProductItem,
): SelectedProduct[] {
  return mergeImportedProduct(list, product, 1);
}

export function mergeImportedProduct(
  list: SelectedProduct[],
  product: ProductItem,
  quantityToAdd: number,
  variation?: { variationId?: number; variationLabel?: string },
): SelectedProduct[] {
  const safeQty = Math.max(1, Math.floor(Number.isFinite(quantityToAdd) ? quantityToAdd : 1));
  const targetVariationId = variation?.variationId ?? product.variationId;
  const targetVariationLabel = variation?.variationLabel ?? product.variationLabel;

  const existingIndex = list.findIndex(
    (item) => item.id === product.id && (item.variationId ?? 0) === (targetVariationId ?? 0),
  );

  if (existingIndex !== -1) {
    return list.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item,
    );
  }

  const categoryLabel = product.categories[0] ?? 'تجهیزات شبکه و زیرساخت';
  return [
    ...list,
    {
      id: product.id,
      name: product.name,
      sku: product.sku,
      image: product.image,
      categoryLabel,
      quantity: safeQty,
      ...(targetVariationId ? { variationId: targetVariationId } : {}),
      ...(targetVariationLabel ? { variationLabel: targetVariationLabel } : {}),
    },
  ];
}

export function updateProductQuantity(
  list: SelectedProduct[],
  productId: number,
  delta: number,
): SelectedProduct[] {
  return list.map((item) => {
    if (item.id !== productId) return item;
    const nextQty = Math.max(1, item.quantity + delta);
    return { ...item, quantity: nextQty };
  });
}

export function setProductQuantity(
  list: SelectedProduct[],
  productId: number,
  quantity: number,
): SelectedProduct[] {
  const parsed = Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1));
  return list.map((item) => (item.id === productId ? { ...item, quantity: parsed } : item));
}

export function removeSelectedProduct(
  list: SelectedProduct[],
  productId: number,
): SelectedProduct[] {
  return list.filter((item) => item.id !== productId);
}

export function getTotalUnitsCount(list: SelectedProduct[]): number {
  return list.reduce((sum, item) => sum + item.quantity, 0);
}

export function validateB2BForm(info: B2BCustomerInfo): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!info.companyName.trim()) {
    errors.companyName = 'وارد کردن نام شرکت یا سازمان الزامی است.';
  }
  if (!info.nationalId.trim()) {
    errors.nationalId = 'وارد کردن شناسه ملی الزامی است.';
  } else if (!isValidNationalId(info.nationalId)) {
    errors.nationalId = 'شناسه ملی حقوقی باید دقیقاً ۱۱ رقم باشد.';
  }
  if (!info.contactName.trim()) {
    errors.contactName = 'نام و نام خانوادگی شخص رابط را وارد کنید.';
  }
  if (!info.mobile.trim()) {
    errors.mobile = 'شماره موبایل الزامی است.';
  } else if (!isValidIranMobile(info.mobile)) {
    errors.mobile = 'فرمت شماره موبایل معتبر نیست (مثال: 09123456789).';
  }
  if (!info.city.trim()) {
    errors.city = 'نام شهر الزامی است.';
  }
  if (!info.activityType.trim()) {
    errors.activityType = 'نوع فعالیت شرکت یا سازمان را مشخص کنید.';
  }
  if (info.economicCode.trim() && !/^\d{10,14}$/.test(normalizeDigits(info.economicCode).replace(/\D/g, ''))) {
    errors.economicCode = 'کد اقتصادی واردشده معتبر نیست.';
  }
  if (info.email.trim() && !isValidEmail(info.email)) {
    errors.email = 'نشانی ایمیل معتبر نیست.';
  }
  if (info.website.trim() && !isValidUrl(info.website)) {
    errors.website = 'نشانی وب‌سایت معتبر نیست.';
  }

  return errors;
}

export function validateB2PForm(info: B2PCustomerInfo): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!info.fullName.trim()) {
    errors.fullName = 'وارد کردن نام و نام خانوادگی الزامی است.';
  }
  if (!info.mobile.trim()) {
    errors.mobile = 'شماره موبایل الزامی است.';
  } else if (!isValidIranMobile(info.mobile)) {
    errors.mobile = 'فرمت شماره موبایل معتبر نیست (مثال: 09123456789).';
  }
  if (!info.city.trim()) {
    errors.city = 'نام شهر الزامی است.';
  }
  if (info.email.trim() && !isValidEmail(info.email)) {
    errors.email = 'نشانی ایمیل معتبر نیست.';
  }

  return errors;
}

export function getCustomerSummaryFields(payload: RequestPayload) {
  if (payload.customerType === 'b2b') {
    const mobile = normalizeIranMobile(payload.b2bInfo.mobile) ?? normalizeDigits(payload.b2bInfo.mobile);
    return {
      typeLabel: 'مشتری سازمانی (B2B)',
      displayName: payload.b2bInfo.companyName.trim(),
      contactPerson: payload.b2bInfo.contactName.trim(),
      mobile,
      city: payload.b2bInfo.city.trim() || payload.projectInfo.city.trim(),
    };
  }
  const mobile = normalizeIranMobile(payload.b2pInfo.mobile) ?? normalizeDigits(payload.b2pInfo.mobile);
  return {
    typeLabel: 'مشتری شخصی (B2P)',
    displayName: payload.b2pInfo.fullName.trim(),
    contactPerson: payload.b2pInfo.fullName.trim(),
    mobile,
    city: payload.b2pInfo.city.trim() || payload.projectInfo.city.trim(),
  };
}

export function buildFullRequestText(payload: RequestPayload): string {
  const summary = getCustomerSummaryFields(payload);
  const lines: string[] = [
    'درخواست پیش‌فاکتور خرید آی‌تی',
    `شماره درخواست موقت: ${payload.requestNumber}`,
    `تاریخ ثبت: ${payload.shamsiDate}`,
    `نوع مشتری: ${summary.typeLabel}`,
  ];

  if (payload.customerType === 'b2b') {
    lines.push(`نام شرکت / سازمان: ${payload.b2bInfo.companyName}`);
    lines.push(`شناسه ملی: ${normalizeDigits(payload.b2bInfo.nationalId)}`);
    lines.push(`نوع فعالیت: ${payload.b2bInfo.activityType}`);
    lines.push(`شخص رابط: ${payload.b2bInfo.contactName}${payload.b2bInfo.contactRole ? ` (${payload.b2bInfo.contactRole})` : ''}`);
    if (payload.b2bInfo.department) lines.push(`واحد سازمانی: ${payload.b2bInfo.department}`);
    if (payload.b2bInfo.economicCode) lines.push(`کد اقتصادی: ${normalizeDigits(payload.b2bInfo.economicCode)}`);
    lines.push(`شماره تماس: ${summary.mobile}`);
    lines.push(`شهر: ${summary.city}`);
    if (payload.b2bInfo.email) lines.push(`ایمیل: ${payload.b2bInfo.email}`);
    if (payload.b2bInfo.website) lines.push(`وب‌سایت: ${payload.b2bInfo.website}`);
  } else {
    lines.push(`نام و نام خانوادگی: ${payload.b2pInfo.fullName}`);
    lines.push(`شماره تماس: ${summary.mobile}`);
    lines.push(`شهر: ${summary.city}`);
    if (payload.b2pInfo.email) lines.push(`ایمیل: ${payload.b2pInfo.email}`);
    if (payload.b2pInfo.deliveryAddress) lines.push(`آدرس تحویل: ${payload.b2pInfo.deliveryAddress}`);
    if (payload.b2pInfo.notes) lines.push(`توضیحات مشتری: ${payload.b2pInfo.notes}`);
  }

  const p = payload.projectInfo;
  if (p.projectTitle || p.projectType || p.city || p.requiredTimeframe || p.notes) {
    lines.push('--- اطلاعات پروژه ---');
    if (p.projectTitle) lines.push(`عنوان پروژه: ${p.projectTitle}`);
    if (p.projectType) lines.push(`نوع پروژه: ${p.projectType}`);
    if (p.city) lines.push(`شهر محل اجرا: ${p.city}`);
    if (p.requiredTimeframe) lines.push(`زمان‌بندی موردنیاز: ${p.requiredTimeframe}`);
    if (p.notes) lines.push(`توضیحات تکمیلی: ${p.notes}`);
  }

  lines.push('--- تجهیزات درخواستی ---');
  payload.selectedProducts.forEach((item, index) => {
    const skuPart = item.sku ? ` | کد: ${item.sku}` : '';
    lines.push(`${toPersianDigits(index + 1)}- ${item.name}${skuPart} | تعداد: ${toPersianDigits(item.quantity)}`);
  });

  lines.push('');
  lines.push('لطفاً درخواست برای اعلام قیمت نهایی و صدور پیش‌فاکتور بررسی شود.');
  return lines.join('\n');
}
