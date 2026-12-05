'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createServer, cafes } = require('../server/server.js');

function request(server, path) {
  const addr = server.address();
  const port = typeof addr === 'object' ? addr.port : addr;
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, body, headers: res.headers }));
    }).on('error', reject);
  });
}

test('GET /api/cafes retorna lista com pelo menos 12 cafés', async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    const res = await request(server, '/api/cafes');
    assert.equal(res.status, 200);
    const data = JSON.parse(res.body);
    assert.ok(Array.isArray(data));
    assert.ok(data.length >= 12);
    const c = data[0];
    for (const k of ['id', 'nome', 'estilo', 'nota', 'preco', 'descricao']) {
      assert.ok(Object.prototype.hasOwnProperty.call(c, k), k);
    }
  } finally {
    server.close();
  }
});

test('GET /api/cafes/:id retorna detalhe e 404 para inexistente', async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    const first = cafes[0];
    const res = await request(server, '/api/cafes/' + first.id);
    assert.equal(res.status, 200);
    const data = JSON.parse(res.body);
    assert.equal(data.id, first.id);
    assert.equal(data.nome, first.nome);

    const miss = await request(server, '/api/cafes/999999');
    assert.equal(miss.status, 404);
  } finally {
    server.close();
  }
});

test('servidor serve index.html em /', async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    const res = await request(server, '/');
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/html/);
    assert.match(res.body, /Comparador de Cafés/);
  } finally {
    server.close();
  }
});
