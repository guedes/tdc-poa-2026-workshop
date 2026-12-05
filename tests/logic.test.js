const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../app/logic.js');

test('createPc trims and converts numbers', () => {
  const pc = L.createPc({ name: '  PC  ', cpu: ' CPU ', gpu: ' GPU ', ram: '16', storage: '512', price: '4500' });
  assert.equal(pc.name, 'PC');
  assert.equal(pc.ram, 16);
  assert.equal(pc.storage, 512);
  assert.equal(pc.price, 4500);
});

test('addPc and removePc', () => {
  const pc = L.createPc({ name: 'A', cpu: 'c', gpu: 'g', ram: 8, storage: 256, price: 1000 });
  let pcs = L.addPc([], pc);
  assert.equal(pcs.length, 1);
  pcs = L.removePc(pcs, pc.id);
  assert.equal(pcs.length, 0);
});

test('validatePc rejects invalid', () => {
  const r = L.validatePc({ name: '', cpu: 'c', gpu: 'g', ram: 0, storage: 1, price: 10 });
  assert.equal(r.ok, false);
  assert.ok(r.errors.length > 0);
});

test('validatePc accepts valid', () => {
  const r = L.validatePc({ name: 'PC', cpu: 'c', gpu: 'g', ram: 8, storage: 256, price: 1000 });
  assert.equal(r.ok, true);
});

test('compare highlights higher ram/storage and lower price', () => {
  const a = L.createPc({ name: 'A', cpu: 'c', gpu: 'g', ram: 16, storage: 512, price: 4000 });
  const b = L.createPc({ name: 'B', cpu: 'c', gpu: 'g', ram: 8, storage: 256, price: 3000 });
  const rows = L.compare(a, b);
  const ram = rows.find((r) => r.label === 'RAM (GB)');
  const price = rows.find((r) => r.label === 'Preço (R$)');
  assert.equal(ram.bestA, true);
  assert.equal(price.bestB, true);
});

test('compare tie highlights both', () => {
  const a = L.createPc({ name: 'A', cpu: 'c', gpu: 'g', ram: 8, storage: 256, price: 3000 });
  const b = L.createPc({ name: 'B', cpu: 'c', gpu: 'g', ram: 8, storage: 256, price: 3000 });
  const rows = L.compare(a, b);
  const ram = rows.find((r) => r.label === 'RAM (GB)');
  assert.equal(ram.bestA, true);
  assert.equal(ram.bestB, true);
});

test('loadPcs handles invalid', () => {
  assert.deepEqual(L.loadPcs('not json'), []);
  assert.deepEqual(L.loadPcs('{"a":1}'), []);
  assert.deepEqual(L.loadPcs('[{"id":"1","name":"PC"}]'), [{ id: '1', name: 'PC' }]);
});

test('formatPrice', () => {
  assert.equal(L.formatPrice(3500), 'R$\u00a03.500,00');
});
