import test from 'node:test';
import assert from 'node:assert/strict';
import type { ProductItem } from '../types/proforma';
import { mergeImportedProduct } from './requestGenerator';
import { buildCleanSearchAfterImport, parseUrlProductImport } from './urlImportParser';

const sampleProduct: ProductItem = {
  id: 7532,
  name: 'هارد SSD سرور دل Dell EMC',
  sku: 'MZ-ILG1T60',
  image: 'https://kharidit.com/sample.jpg',
  categories: ['هارد سرور'],
  inStock: true,
  shortDescription: '',
};

test('parses single product_id and quantity from URL ignoring untrusted metadata', () => {
  const result = parseUrlProductImport(
    '?product_id=7532&quantity=3&name=FakeProduct&price=1000',
  );
  assert.equal(result.hasImportParams, true);
  assert.equal(result.invalidReason, null);
  assert.deepEqual(result.items, [{ productId: 7532, quantity: 3, variationId: undefined }]);
});

test('supports Persian digits and defaults missing quantity to 1', () => {
  const result = parseUrlProductImport('?product_id=۷۵۳۲');
  assert.equal(result.hasImportParams, true);
  assert.equal(result.invalidReason, null);
  assert.deepEqual(result.items, [{ productId: 7532, quantity: 1, variationId: undefined }]);
});

test('rejects invalid or non-numeric product_id and quantity values', () => {
  const badId = parseUrlProductImport('?product_id=abc&quantity=2');
  assert.equal(badId.hasImportParams, true);
  assert.ok(badId.invalidReason);
  assert.equal(badId.items.length, 0);

  const zeroQty = parseUrlProductImport('?product_id=123&quantity=0');
  assert.equal(zeroQty.hasImportParams, true);
  assert.ok(zeroQty.invalidReason);
});

test('supports future multi-product items and variation IDs cleanly', () => {
  const multi = parseUrlProductImport('?items=101:2,202:5:901,101:1');
  assert.equal(multi.invalidReason, null);
  assert.deepEqual(multi.items, [
    { productId: 101, quantity: 3, variationId: undefined },
    { productId: 202, quantity: 5, variationId: 901 },
  ]);
});

test('cleans import query params while preserving unrelated parameters', () => {
  assert.equal(buildCleanSearchAfterImport('?product_id=7532&quantity=2'), '');
  assert.equal(
    buildCleanSearchAfterImport('?product_id=7532&quantity=2&utm_source=store'),
    '?utm_source=store',
  );
});

test('merges imported product into existing LocalStorage list without duplicates', () => {
  const initial = mergeImportedProduct([], sampleProduct, 2);
  assert.equal(initial.length, 1);
  assert.equal(initial[0].quantity, 2);

  // Importing the same product again adds quantities cleanly without duplicating the row
  const merged = mergeImportedProduct(initial, sampleProduct, 3);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 5);

  // Different variation stays distinct for future variable WooCommerce products
  const varied = mergeImportedProduct(merged, sampleProduct, 1, {
    variationId: 9001,
    variationLabel: 'گارانتی طلایی',
  });
  assert.equal(varied.length, 2);
  assert.equal(varied[1].variationId, 9001);
});
