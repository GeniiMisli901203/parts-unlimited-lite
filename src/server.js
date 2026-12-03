'use strict';

const http = require('node:http');

const { products, filterProducts, getProduct } = require('./catalog');
const { renderPage } = require('./page');

const PORT = Number(process.env.PORT) || 3000;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  });
  res.end(body);
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(html),
  });
  res.end(html);
}

function handle(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'method not allowed' });
    return;
  }

  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;

  if (pathname === '/' || pathname === '/index.html') {
    sendHtml(res, 200, renderPage(products));
    return;
  }

  if (pathname === '/health') {
    sendJson(res, 200, { status: 'ok', uptime: process.uptime() });
    return;
  }

  if (pathname === '/api/products') {
    const params = url.searchParams;
    const maxPriceRaw = params.get('maxPrice');
    const items = filterProducts({
      category: params.get('category') || undefined,
      maxPrice: maxPriceRaw === null ? undefined : Number(maxPriceRaw),
      q: params.get('q') || undefined,
    });
    sendJson(res, 200, items);
    return;
  }

  const single = pathname.match(/^\/api\/products\/(\d+)$/);
  if (single) {
    const product = getProduct(Number(single[1]));
    if (!product) {
      sendJson(res, 404, { error: 'not found' });
      return;
    }
    sendJson(res, 200, product);
    return;
  }

  sendJson(res, 404, { error: 'not found' });
}

function createServer() {
  return http.createServer((req, res) => {
    try {
      handle(req, res);
    } catch (error) {
      console.error('unhandled error:', error);
      sendJson(res, 500, { error: 'internal server error' });
    }
  });
}

if (require.main === module) {
  const server = createServer();
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Порт ${PORT} занят. Освободите его или задайте другой: PORT=3100 npm start`);
      process.exit(1);
    }
    throw error;
  });
  server.listen(PORT, () => {
    console.log(`Parts Unlimited Lite слушает http://localhost:${PORT}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
    });
  }
}

module.exports = { createServer };
