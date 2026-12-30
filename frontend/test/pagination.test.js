import test from 'node:test';
import assert from 'node:assert/strict';
import { getPage, pageNumbers, PAGE_SIZE } from '../src/components/pagination.js';

const items = Array.from({ length: 16 }, (_, i) => i + 1);

test('seven items per page, with the remainder on the last page', () => {
  assert.equal(PAGE_SIZE, 7);
  assert.deepEqual(getPage(items, 1).items, [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(getPage(items, 2).items, [8, 9, 10, 11, 12, 13, 14]);
  assert.deepEqual(getPage(items, 3).items, [15, 16]);
  assert.equal(getPage(items, 3).pageCount, 3);
  assert.equal(getPage(items, 3).lastItem, 16);
});

test('clamps page after data shrinks and handles empty lists', () => {
  assert.equal(getPage(items.slice(0, 8), 3).page, 2);
  assert.equal(getPage(items, -2).page, 1);
  assert.equal(getPage(items, 99).page, 3);
  assert.deepEqual(getPage([], 3), {
    page: 1, pageCount: 1, total: 0, firstItem: 0, lastItem: 0, items: []
  });
});

test('short lists have consecutive numbered pages; long ones keep first and last', () => {
  assert.deepEqual(pageNumbers(2, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(5, 12), [1, '…', 3, 4, 5, 6, 7, '…', 12]);
});

test('counts for second page match its visible range', () => {
  const result = getPage(items, 2);
  assert.equal(result.firstItem, 8);
  assert.equal(result.lastItem, 14);
  assert.equal(result.total, 16);
  assert.equal(result.items.length, 7);
  assert.equal(result.page, 2);
});

test('single page never creates an extra page', () => {
  assert.equal(getPage(items.slice(0, 7), 2).pageCount, 1);
  assert.equal(getPage(items.slice(0, 7), 2).page, 1);
  assert.deepEqual(getPage(items, 'bad').items, items.slice(0, 7));
});
