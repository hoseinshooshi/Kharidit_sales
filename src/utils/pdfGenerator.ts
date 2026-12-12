import { jsPDF } from 'jspdf';
import { APP_CONFIG } from '../config/appConfig.js';
import type { RequestPayload } from '../types/proforma';
import { normalizeDigits, toPersianDigits } from './formatters';
import { getCustomerSummaryFields, getTotalUnitsCount } from './requestGenerator';

const A4_WIDTH_PX = 1240;
const A4_HEIGHT_PX = 1754;
const MARGIN_X = 72;
const CONTENT_WIDTH = A4_WIDTH_PX - MARGIN_X * 2;

const DISCLAIMER_TEXT =
  'این سند صرفاً درخواست اولیه مشتری برای دریافت پیش‌فاکتور است و به‌منزله پیش‌فاکتور رسمی یا تعهد فروش محسوب نمی‌شود. قیمت و شرایط نهایی پس از بررسی درخواست توسط کارشناسان فروش خرید آی‌تی اعلام خواهد شد.';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && !words[0])) return [''];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function createA4Canvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = A4_WIDTH_PX;
  canvas.height = A4_HEIGHT_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('مرورگر امکان رندر سند PDF را ندارد.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, A4_WIDTH_PX, A4_HEIGHT_PX);
  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';
  return { canvas, ctx };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  payload: RequestPayload,
  pageNumber: number,
) {
  // Top brand accent strip
  ctx.fillStyle = '#005A8D';
  ctx.fillRect(0, 0, A4_WIDTH_PX * 0.72, 12);
  ctx.fillStyle = '#F48221';
  ctx.fillRect(A4_WIDTH_PX * 0.72, 0, A4_WIDTH_PX * 0.28, 12);

  // Header container
  const headerTop = 48;
  const headerRight = A4_WIDTH_PX - MARGIN_X;
  const headerLeft = MARGIN_X;

  if (logo) {
    const targetH = 68;
    const ratio = logo.naturalWidth && logo.naturalHeight ? logo.naturalWidth / logo.naturalHeight : 2.1;
    const targetW = targetH * ratio;
    ctx.drawImage(logo, headerRight - targetW, headerTop, targetW, targetH);
  } else {
    ctx.fillStyle = '#005A8D';
    ctx.textAlign = 'right';
    ctx.font = '32px "Lalezar", sans-serif';
    ctx.fillText('خرید آی‌تی', headerRight, headerTop + 34);
  }

  // Title & Metadata on left side
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '36px "Lalezar", sans-serif';
  ctx.fillText('درخواست پیش‌فاکتور', headerLeft, headerTop + 20);

  ctx.fillStyle = '#475569';
  ctx.font = '21px "Markazi Text", sans-serif';
  ctx.fillText(`شماره درخواست موقت: ${payload.requestNumber}`, headerLeft, headerTop + 56);
  ctx.fillText(`تاریخ تهیه درخواست: ${payload.shamsiDate}  |  صفحه ${toPersianDigits(pageNumber)}`, headerLeft, headerTop + 86);

  // Hairline divider
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, 160);
  ctx.lineTo(A4_WIDTH_PX - MARGIN_X, 160);
  ctx.stroke();
}

function drawKeyValueGrid(
  ctx: CanvasRenderingContext2D,
  title: string,
  entries: Array<{ label: string; value: string }>,
  startY: number,
): number {
  if (entries.length === 0) return startY;

  ctx.textAlign = 'right';
  ctx.fillStyle = '#005A8D';
  ctx.font = '24px "Lalezar", sans-serif';
  ctx.fillText(title, A4_WIDTH_PX - MARGIN_X, startY + 14);

  const boxTop = startY + 34;
  const rows = Math.ceil(entries.length / 2);
  const rowHeight = 38;
  const boxHeight = rows * rowHeight + 24;

  drawRoundedRect(ctx, MARGIN_X, boxTop, CONTENT_WIDTH, boxHeight, 10);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const colWidth = CONTENT_WIDTH / 2;
  entries.forEach((entry, idx) => {
    const row = Math.floor(idx / 2);
    const col = idx % 2; // 0 = right column, 1 = left column
    const xRight = A4_WIDTH_PX - MARGIN_X - 20 - col * colWidth;
    const y = boxTop + 30 + row * rowHeight;

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = '600 19px "Markazi Text", sans-serif';
    const labelText = `${entry.label}: `;
    const labelWidth = ctx.measureText(labelText).width;
    ctx.fillText(labelText, xRight, y);

    ctx.fillStyle = '#0F172A';
    ctx.font = '500 20px "Markazi Text", sans-serif';
    const maxValWidth = colWidth - labelWidth - 36;
    const valLines = wrapTextLines(ctx, entry.value, maxValWidth);
    ctx.fillText(valLines[0] ?? '', xRight - labelWidth - 4, y);
  });

  return boxTop + boxHeight + 28;
}

function drawTableHeader(ctx: CanvasRenderingContext2D, y: number): number {
  const rowH = 44;
  drawRoundedRect(ctx, MARGIN_X, y, CONTENT_WIDTH, rowH, 8);
  ctx.fillStyle = '#005A8D';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 20px "Markazi Text", sans-serif';

  // Columns (RTL right-to-left): ردیف (70) | نام محصول (630) | کد محصول / SKU (260) | تعداد درخواستی (136)
  ctx.textAlign = 'center';
  ctx.fillText('ردیف', A4_WIDTH_PX - MARGIN_X - 35, y + rowH / 2);

  ctx.textAlign = 'right';
  ctx.fillText('نام تجهیز / محصول', A4_WIDTH_PX - MARGIN_X - 88, y + rowH / 2);

  ctx.textAlign = 'center';
  ctx.fillText('کد محصول (SKU)', MARGIN_X + 276, y + rowH / 2);
  ctx.fillText('تعداد درخواستی', MARGIN_X + 82, y + rowH / 2);

  return y + rowH;
}

function drawDisclaimerFooter(ctx: CanvasRenderingContext2D, payload: RequestPayload) {
  const footerTop = A4_HEIGHT_PX - 178;
  drawRoundedRect(ctx, MARGIN_X, footerTop, CONTENT_WIDTH, 118, 10);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.strokeStyle = '#FDBA74';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9A3412';
  ctx.font = '700 20px "Markazi Text", sans-serif';
  ctx.fillText('توضیح مهم:', A4_WIDTH_PX - MARGIN_X - 20, footerTop + 26);

  ctx.fillStyle = '#7C2D12';
  ctx.font = '500 19px "Markazi Text", sans-serif';
  const lines = wrapTextLines(ctx, DISCLAIMER_TEXT, CONTENT_WIDTH - 40);
  lines.forEach((line, idx) => {
    ctx.fillText(line, A4_WIDTH_PX - MARGIN_X - 20, footerTop + 56 + idx * 28);
  });

  // Bottom bar
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '18px "Markazi Text", sans-serif';
  ctx.fillText(
    `سامانه درخواست پیش‌فاکتور خرید آی‌تی — sales.kharidit.com | ${payload.requestNumber}`,
    A4_WIDTH_PX / 2,
    A4_HEIGHT_PX - 34,
  );
}

export async function generateProformaPdf(payload: RequestPayload): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const logo = await loadImage(APP_CONFIG.LOGO_PATH);
  const summary = getCustomerSummaryFields(payload);

  const customerEntries: Array<{ label: string; value: string }> = [
    { label: 'نوع مشتری', value: summary.typeLabel },
  ];

  if (payload.customerType === 'b2b') {
    customerEntries.push(
      { label: 'نام شرکت / سازمان', value: payload.b2bInfo.companyName },
      { label: 'شناسه ملی', value: normalizeDigits(payload.b2bInfo.nationalId) },
      { label: 'شخص رابط', value: payload.b2bInfo.contactName },
      { label: 'شماره موبایل', value: summary.mobile },
      { label: 'شهر', value: payload.b2bInfo.city },
      { label: 'نوع فعالیت', value: payload.b2bInfo.activityType },
    );
    if (payload.b2bInfo.economicCode) {
      customerEntries.push({
        label: 'کد اقتصادی',
        value: normalizeDigits(payload.b2bInfo.economicCode),
      });
    }
    if (payload.b2bInfo.contactRole) {
      customerEntries.push({ label: 'سمت شخص رابط', value: payload.b2bInfo.contactRole });
    }
    if (payload.b2bInfo.department) {
      customerEntries.push({ label: 'واحد سازمانی', value: payload.b2bInfo.department });
    }
    if (payload.b2bInfo.email) {
      customerEntries.push({ label: 'ایمیل', value: payload.b2bInfo.email });
    }
    if (payload.b2bInfo.website) {
      customerEntries.push({ label: 'وب‌سایت', value: payload.b2bInfo.website });
    }
  } else {
    customerEntries.push(
      { label: 'نام و نام خانوادگی', value: payload.b2pInfo.fullName },
      { label: 'شماره موبایل', value: summary.mobile },
      { label: 'شهر', value: payload.b2pInfo.city },
    );
    if (payload.b2pInfo.email) {
      customerEntries.push({ label: 'ایمیل', value: payload.b2pInfo.email });
    }
    if (payload.b2pInfo.deliveryAddress) {
      customerEntries.push({ label: 'آدرس تحویل', value: payload.b2pInfo.deliveryAddress });
    }
  }

  const projectEntries: Array<{ label: string; value: string }> = [];
  if (payload.projectInfo.projectTitle) {
    projectEntries.push({ label: 'عنوان پروژه', value: payload.projectInfo.projectTitle });
  }
  if (payload.projectInfo.projectType) {
    projectEntries.push({ label: 'نوع پروژه', value: payload.projectInfo.projectType });
  }
  if (payload.projectInfo.city) {
    projectEntries.push({ label: 'شهر محل اجرا', value: payload.projectInfo.city });
  }
  if (payload.projectInfo.requiredTimeframe) {
    projectEntries.push({ label: 'زمان‌بندی تأمین', value: payload.projectInfo.requiredTimeframe });
  }

  const combinedNotes = [payload.projectInfo.notes, payload.customerType === 'b2p' ? payload.b2pInfo.notes : '']
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' — ');

  const pages: HTMLCanvasElement[] = [];
  let pageNumber = 1;
  let { canvas, ctx } = createA4Canvas();
  drawHeader(ctx, logo, payload, pageNumber);

  let cursorY = 186;
  cursorY = drawKeyValueGrid(ctx, 'مشخصات متقاضی', customerEntries, cursorY);
  if (projectEntries.length > 0) {
    cursorY = drawKeyValueGrid(ctx, 'اطلاعات پروژه', projectEntries, cursorY);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#005A8D';
  ctx.font = '24px "Lalezar", sans-serif';
  ctx.fillText(
    `فهرست تجهیزات درخواستی (${toPersianDigits(payload.selectedProducts.length)} ردیف / جمع ${toPersianDigits(getTotalUnitsCount(payload.selectedProducts))} عدد)`,
    A4_WIDTH_PX - MARGIN_X,
    cursorY + 14,
  );
  cursorY += 34;
  cursorY = drawTableHeader(ctx, cursorY);

  const pageBottomLimit = A4_HEIGHT_PX - 230;

  payload.selectedProducts.forEach((item, index) => {
    ctx.font = '500 20px "Markazi Text", sans-serif';
    const nameLines = wrapTextLines(ctx, item.name, 600);
    const rowHeight = Math.max(48, nameLines.length * 26 + 20);

    if (cursorY + rowHeight > pageBottomLimit) {
      pages.push(canvas);
      pageNumber += 1;
      const next = createA4Canvas();
      canvas = next.canvas;
      ctx = next.ctx;
      drawHeader(ctx, logo, payload, pageNumber);
      cursorY = drawTableHeader(ctx, 186);
    }

    // Zebra background
    ctx.fillStyle = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(MARGIN_X, cursorY, CONTENT_WIDTH, rowHeight);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, cursorY + rowHeight);
    ctx.lineTo(A4_WIDTH_PX - MARGIN_X, cursorY + rowHeight);
    ctx.stroke();

    const midY = cursorY + rowHeight / 2;

    // Index
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '600 20px "Markazi Text", sans-serif';
    ctx.fillText(toPersianDigits(index + 1), A4_WIDTH_PX - MARGIN_X - 35, midY);

    // Name (multi-line safe)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 20px "Markazi Text", sans-serif';
    const startTextY = cursorY + 24;
    nameLines.forEach((line, lIdx) => {
      ctx.fillText(line, A4_WIDTH_PX - MARGIN_X - 88, startTextY + lIdx * 26);
    });

    // SKU
    ctx.textAlign = 'center';
    ctx.fillStyle = '#334155';
    ctx.font = '18px monospace';
    ctx.fillText(item.sku ? item.sku : '—', MARGIN_X + 276, midY);

    // Quantity (NO price!)
    ctx.fillStyle = '#005A8D';
    ctx.font = '700 22px "Markazi Text", sans-serif';
    ctx.fillText(`${toPersianDigits(item.quantity)} عدد`, MARGIN_X + 82, midY);

    cursorY += rowHeight;
  });

  // Notes block if present
  if (combinedNotes) {
    ctx.font = '500 19px "Markazi Text", sans-serif';
    const noteLines = wrapTextLines(ctx, combinedNotes, CONTENT_WIDTH - 40);
    const notesBoxHeight = noteLines.length * 28 + 56;

    if (cursorY + notesBoxHeight + 20 > pageBottomLimit) {
      pages.push(canvas);
      pageNumber += 1;
      const next = createA4Canvas();
      canvas = next.canvas;
      ctx = next.ctx;
      drawHeader(ctx, logo, payload, pageNumber);
      cursorY = 186;
    } else {
      cursorY += 24;
    }

    drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_WIDTH, notesBoxHeight, 10);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#005A8D';
    ctx.font = '700 20px "Markazi Text", sans-serif';
    ctx.fillText('توضیحات تکمیلی مشتری:', A4_WIDTH_PX - MARGIN_X - 20, cursorY + 24);

    ctx.fillStyle = '#334155';
    ctx.font = '500 19px "Markazi Text", sans-serif';
    noteLines.forEach((line, lIdx) => {
      ctx.fillText(line, A4_WIDTH_PX - MARGIN_X - 20, cursorY + 54 + lIdx * 28);
    });
  }

  drawDisclaimerFooter(ctx, payload);
  pages.push(canvas);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((pageCanvas, idx) => {
    if (idx > 0) doc.addPage();
    const imgData = pageCanvas.toDataURL('image/jpeg', 0.94);
    doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  });

  doc.save(`${payload.requestNumber}.pdf`);
}
