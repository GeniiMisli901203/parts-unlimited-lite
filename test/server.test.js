'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { createServer } = require('../src/server');

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /health отвечает 200 и status=ok', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/health`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/json/);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.uptime, 'number');
  });
});

test('GET /api/products фильтрует по категории', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/products?category=brakes`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.length, 3);
    assert.ok(body.every((p) => p.category === 'brakes'));
  });
});

test('GET /api/products?maxPrice=abc не роняет сервер', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/products?maxPrice=abc`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.length, 6);
  });
});

test('GET /api/products?q=zzz возвращает пустой массив и 200', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/products?q=zzz`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  });
});

test('GET /api/products/:id возвращает товар или 404', async () => {
  await withServer(async (base) => {
    const found = await fetch(`${base}/api/products/1`);
    assert.equal(found.status, 200);
    assert.equal((await found.json()).name, 'Brake Pads Front');

    const missing = await fetch(`${base}/api/products/9999`);
    assert.equal(missing.status, 404);
    assert.match(missing.headers.get('content-type'), /application\/json/);
  });
});

test('неизвестный путь отдаёт 404 в JSON', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/nope`);
    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.equal((await response.json()).error, 'not found');
  });
});

test('GET / отдаёт HTML-страницу каталога', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const html = await response.text();
    assert.match(html, /Parts Unlimited/);
    assert.match(html, /Brake Pads Front/);
  });
});
