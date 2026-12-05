const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server/server.js');

let server;
let baseUrl;

test.before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = 'http://127.0.0.1:' + port;
});

test.after(() => {
  if (server) server.close();
});

test('GET /api/cafes retorna lista com pelo menos 12 cafés', async () => {
  const res = await fetch(baseUrl + '/api/cafes');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data));
  assert.ok(data.length >= 12);
  const c = data[0];
  for (const k of ['id', 'nome', 'estilo', 'nota', 'preco', 'descricao']) {
    assert.ok(Object.prototype.hasOwnProperty.call(c, k));
  }
});

test('GET /api/cafes/:id retorna detalhe', async () => {
  const res = await fetch(baseUrl + '/api/cafes/1');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.id, 1);
});

test('GET /api/cafes/999 retorna 404', async () => {
  const res = await fetch(baseUrl + '/api/cafes/999');
  assert.equal(res.status, 404);
});

test('GET / serve index.html', async () => {
  const res = await fetch(baseUrl + '/');
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.match(text, /<html/i);
});

test('GET /arquivo-inexistente retorna 404', async () => {
  const res = await fetch(baseUrl + '/nao-existe.html');
  assert.equal(res.status, 404);
});

test('path traversal é bloqueado', async () => {
  const res = await fetch(baseUrl + '/..%2Fpackage.json');
  assert.ok(res.status === 403 || res.status === 404);
});
