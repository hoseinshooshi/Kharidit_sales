import test from 'node:test';
import assert from 'node:assert/strict';
import type { ProductItem, RequestPayload } from '../types/proforma';
import {
  addOrIncrementProduct,
  buildFullRequestText,
  generateTempRequestNumber,
  removeSelectedProduct,
  updateProductQuantity,
  validateB2BForm,
  validateB2PForm,
} from './requestGenerator';
import { buildSmsMessage, buildSmsUri, calculateSmsStats } from './smsGenerator';
import { buildWhatsAppMessage, buildWhatsAppUrl } from './whatsappGenerator';

const sampleProductA: ProductItem = {
  id: 101,
  name: 'سوییچ شبکه سیسکو Catalyst 2960-X',
  sku: 'WS-C2960X-24TS-L',
  image: 'https://kharidit.com/sample.jpg',
  categories: ['سوییچ شبکه'],
  inStock: true,
  shortDescription: 'سوییچ مدیریتی ۲۴ پورت',
};

const sampleProductB: ProductItem = {
  id: 202,
  name: 'هارد سرور دل 1.6TB SAS',
  sku: 'DELL-1600-SAS',
  image: '',
  categories: ['هارد سرور'],
  inStock: true,
  shortDescription: '',
};

const sampleB2BPayload: RequestPayload = {
  requestNumber: 'KH-REQ-1405-123456',
  shamsiDate: '۲۱ آذر ۱۴۰۵',
  customerType: 'b2b',
  selectedProducts: [
    {
      id: sampleProductA.id,
      name: sampleProductA.name,
      sku: sampleProductA.sku,
      image: sampleProductA.image,
      categoryLabel: 'سوییچ شبکه',
      quantity: 2,
    },
    {
      id: sampleProductB.id,
      name: sampleProductB.name,
      sku: sampleProductB.sku,
      image: '',
      categoryLabel: 'هارد سرور',
      quantity: 5,
    },
  ],
  projectInfo: {
    projectTitle: 'تجهیز دیتاسنتر مرکزی',
    projectType: 'زیرساخت دیتاسنتر',
    city: 'تهران',
    requiredTimeframe: 'فوری (تا ۱ هفته)',
    notes: 'نیاز به گارانتی شرکتی',
  },
  b2bInfo: {
    companyName: 'شرکت داده‌پردازی نوین',
    nationalId: '۱۰۱۰۱۲۳۴۵۶۷',
    contactName: 'علی رضایی',
    mobile: '۰۹۱۲۳۴۵۶۷۸۹',
    city: 'تهران',
    activityType: 'پیمانکار شبکه و فناوری اطلاعات',
    economicCode: '',
    contactRole: 'مدیر زیرساخت',
    department: 'فنی',
    email: 'ali@novin.ir',
    website: '',
  },
  b2pInfo: {
    fullName: '',
    mobile: '',
    city: '',
    email: '',
    deliveryAddress: '',
    notes: '',
  },
};

test('cart selection prevents duplicates and enforces min quantity 1', () => {
  let list = addOrIncrementProduct([], sampleProductA);
  assert.equal(list.length, 1);
  assert.equal(list[0].quantity, 1);

  // Adding the same product again increments quantity without duplicating row
  list = addOrIncrementProduct(list, sampleProductA);
  assert.equal(list.length, 1);
  assert.equal(list[0].quantity, 2);

  // Decrementing stops at 1
  list = updateProductQuantity(list, sampleProductA.id, -5);
  assert.equal(list[0].quantity, 1);

  list = removeSelectedProduct(list, sampleProductA.id);
  assert.equal(list.length, 0);
});

test('generates temporary KH-REQ request number with current Shamsi year', () => {
  const reqId = generateTempRequestNumber(new Date(2026, 11, 12), 456);
  assert.equal(reqId, 'KH-REQ-1405-000456');
});

test('validates B2B and B2P forms properly', () => {
  const b2bErrors = validateB2BForm({
    companyName: '',
    nationalId: '123',
    contactName: '',
    mobile: '0712',
    city: '',
    activityType: '',
    economicCode: '',
    contactRole: '',
    department: '',
    email: 'invalid',
    website: '',
  });
  assert.ok(b2bErrors.companyName);
  assert.ok(b2bErrors.nationalId);
  assert.ok(b2bErrors.mobile);
  assert.ok(b2bErrors.email);

  const validB2B = validateB2BForm(sampleB2BPayload.b2bInfo);
  assert.deepEqual(validB2B, {});

  const b2pErrors = validateB2PForm({
    fullName: '',
    mobile: '۰۹۱۲۳۴۵۶۷۸۹',
    city: 'اصفهان',
    email: '',
    deliveryAddress: '',
    notes: '',
  });
  assert.ok(b2pErrors.fullName);
  assert.equal(b2pErrors.mobile, undefined);
});

test('builds SMS message, calculates UCS-2 segments, and formats iOS/Android URIs without prices', () => {
  const sms = buildSmsMessage(sampleB2BPayload);
  assert.ok(sms.message.includes('KH-REQ-1405-123456'));
  assert.ok(sms.message.includes('09123456789'));
  assert.ok(sms.message.includes('تعداد: 2'));
  assert.ok(!sms.message.includes('تومان'));
  assert.ok(!sms.message.includes('ریال'));
  assert.ok(sms.charCount > 0);
  assert.ok(sms.segments >= 1);

  const androidUri = buildSmsUri('09120001122', sms.message, 'android');
  const iosUri = buildSmsUri('09120001122', sms.message, 'ios');
  assert.ok(androidUri.startsWith('sms:09120001122?body='));
  assert.ok(iosUri.startsWith('sms:09120001122&body='));

  const shortStats = calculateSmsStats('سلام');
  assert.equal(shortStats.segments, 1);
  assert.equal(shortStats.isMultipart, false);
});

test('builds WhatsApp message and Click-to-Chat URL cleanly without prices', () => {
  const msg = buildWhatsAppMessage(sampleB2BPayload);
  assert.ok(msg.includes('شرکت داده‌پردازی نوین'));
  assert.ok(msg.includes('WS-C2960X-24TS-L'));
  assert.ok(!msg.includes('تومان'));
  const waUrl = buildWhatsAppUrl('09123456789', msg);
  assert.ok(waUrl.startsWith('https://wa.me/989123456789?text='));

  const fullText = buildFullRequestText(sampleB2BPayload);
  assert.ok(fullText.includes('تجهیز دیتاسنتر مرکزی'));
});
