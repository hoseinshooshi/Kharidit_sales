import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatShamsiDate,
  gregorianToJalali,
  isValidEmail,
  isValidIranMobile,
  isValidNationalId,
  normalizeDigits,
  normalizeIranMobile,
  stripHtmlAndDecode,
  toPersianDigits,
} from './formatters';

test('normalizes Persian and Arabic digits to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeDigits('٠٩١٢٣٤٥٦٧٨٩'), '09123456789');
  assert.equal(toPersianDigits('1405/09/21'), '۱۴۰۵/۰۹/۲۱');
});

test('validates Iranian mobile numbers in Persian, English, and +98 formats', () => {
  assert.equal(normalizeIranMobile('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeIranMobile('+98 912 345 6789'), '09123456789');
  assert.equal(normalizeIranMobile('00989123456789'), '09123456789');
  assert.equal(isValidIranMobile('۰۹۳۵۱۱۱۲۲۳۳'), true);
  assert.equal(isValidIranMobile('08123456789'), false);
  assert.equal(isValidIranMobile('091234'), false);
});

test('validates 11-digit legal national IDs and optional emails', () => {
  assert.equal(isValidNationalId('۱۰۱۰۱۲۳۴۵۶۷'), true);
  assert.equal(isValidNationalId('1010123456'), false);
  assert.equal(isValidEmail('sales@company.ir'), true);
  assert.equal(isValidEmail('bad-email'), false);
});

test('converts Gregorian dates to accurate Jalali (Shamsi) dates', () => {
  // 2026-03-21 is 1405-01-01 (Nowruz 1405)
  assert.deepEqual(gregorianToJalali(2026, 3, 21), [1405, 1, 1]);
  // 2026-12-12 is 1405-09-21
  const formatted = formatShamsiDate(new Date(2026, 11, 12));
  assert.equal(formatted.year, '1405');
  assert.equal(formatted.monthName, 'آذر');
});

test('strips HTML tags safely from WooCommerce descriptions', () => {
  assert.equal(
    stripHtmlAndDecode('<p dir="ltr">هارد&nbsp;SSD &amp; سرور</p>'),
    'هارد SSD & سرور',
  );
});
