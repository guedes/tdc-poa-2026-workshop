const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  validateComputer,
  bestInSpec,
  loadComputers,
  saveComputers,
  formatPrice
} = require('../app/app.js');

test('validateComputer accepts valid input', () => {
  const r = validateComputer({ name: 'PC', cpu: 'Ryzen', gpu: 'RTX', ram: '16', storage: '512', price: '5000' });
  assert.equal(r.ok, true);
  assert.equal(r.data.ram, 16);
  assert.equal(r.data.storage, 512);
  assert.equal(r.data.price, 5000);
  assert.deepEqual(r.errors, []);
});

test('validateComputer rejects empty/invalid input', () => {
  const r = validateComputer({ name: '', cpu: 'x', gpu: 'y', ram: 0, storage: 1.5, price: -1 });
  assert.equal(r.ok, false);
  assert.ok(r.errors.length > 0);
  assert.ok(r.fieldErrors.name);
  assert.ok(r.fieldErrors.ram);
  assert.ok(r.fieldErrors.storage);
  assert.ok(r.fieldErrors.price);
});

test('validateComputer rejects decimal ram/storage', () => {
  const r = validateComputer({ name: 'PC', cpu: 'c', gpu: 'g', ram: 16.5, storage: 512, price: 100 });
  assert.equal(r.ok, false);
});

test('bestInSpec for ram (higher better)', () => {
  const a = { ram: 16 };
  const b = { ram: 8 };
  assert.equal(bestInSpec('ram', a, b), 'a');
  assert.equal(bestInSpec('ram', b, a), 'b');
  assert.equal(bestInSpec('ram', { ram: 8 }, { ram: 8 }), 'both');
});

test('bestInSpec for storage (higher better)', () => {
  const a = { storage: 1024 };
  const b = { storage: 512 };
  assert.equal(bestInSpec('storage', a, b), 'a');
});

test('bestInSpec for price (lower better)', () => {
  const a = { price: 5000 };
  const b = { price: 3000 };
  assert.equal(bestInSpec('price', a, b), 'b');
  assert.equal(bestInSpec('price', { price: 3000 }, { price: 3000 }), 'both');
});

test('loadComputers returns [] for null/invalid/corrupt', () => {
  assert.deepEqual(loadComputers({ getItem: () => null }), []);
  assert.deepEqual(loadComputers({ getItem: () => '{bad json' }), []);
  assert.deepEqual(loadComputers({ getItem: () => JSON.stringify({ foo: 1 }) }), []);
});

test('loadComputers returns computers array', () => {
  const list = [{ id: 1, name: 'PC' }];
  assert.deepEqual(loadComputers({ getItem: () => JSON.stringify({ computers: list }) }), list);
});

test('saveComputers persists under pc-comparator key', () => {
  let saved = null;
  const storage = { setItem: (k, v) => { saved = { k, v }; } };
  saveComputers(storage, [{ id: 1 }]);
  assert.equal(saved.k, 'pc-comparator');
  assert.deepEqual(JSON.parse(saved.v), { computers: [{ id: 1 }] });
});

test('formatPrice formats pt-BR', () => {
  assert.equal(formatPrice(5000), 'R$ 5.000,00');
  assert.equal(formatPrice(1234.5), 'R$ 1.234,50');
});