const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const cafes = [
  { id: 1, nome: 'Espresso Clássico', estilo: 'Espresso', nota: 8.5, preco: 6.00, descricao: 'Café forte e encorpado, servido em dose única.' },
  { id: 2, nome: 'Cappuccino Cremoso', estilo: 'Cappuccino', nota: 9.0, preco: 12.00, descricao: 'Espresso com leite vaporizado e espuma cremosa.' },
  { id: 3, nome: 'Cold Brew Suave', estilo: 'Cold Brew', nota: 8.0, preco: 14.00, descricao: 'Café extraído a frio por 12 horas, sabor suave.' },
  { id: 4, nome: 'Latte Doce', estilo: 'Latte', nota: 7.5, preco: 11.00, descricao: 'Espresso com bastante leite e toque de baunilha.' },
  { id: 5, nome: 'Americano Tradicional', estilo: 'Americano', nota: 7.0, preco: 7.50, descricao: 'Espresso diluído em água quente.' },
  { id: 6, nome: 'Mocha Chocolate', estilo: 'Mocha', nota: 8.8, preco: 13.50, descricao: 'Espresso com chocolate e leite vaporizado.' },
  { id: 7, nome: 'Macchiato Intenso', estilo: 'Macchiato', nota: 8.2, preco: 9.00, descricao: 'Espresso marcado com uma nuvem de espuma.' },
  { id: 8, nome: 'Flat White Aveludado', estilo: 'Flat White', nota: 9.2, preco: 12.50, descricao: 'Microespuma de leite sobre espresso duplo.' },
  { id: 9, nome: 'Ristretto Curto', estilo: 'Ristretto', nota: 8.7, preco: 6.50, descricao: 'Extração curta e concentrada.' },
  { id: 10, nome: 'Affogato Gelado', estilo: 'Affogato', nota: 9.5, preco: 15.00, descricao: 'Espresso derramado sobre sorvete de baunilha.' },
  { id: 11, nome: 'Espresso Duplo', estilo: 'Espresso', nota: 8.0, preco: 8.00, descricao: 'Dose dupla de espresso.' },
  { id: 12, nome: 'Cappuccino Vegano', estilo: 'Cappuccino', nota: 7.8, preco: 13.00, descricao: 'Cappuccino preparado com leite de aveia.' },
  { id: 13, nome: 'Cold Brew Citrus', estilo: 'Cold Brew', nota: 8.6, preco: 14.50, descricao: 'Cold brew com toque de laranja.' },
  { id: 14, nome: 'Latte Caramelo', estilo: 'Latte', nota: 8.3, preco: 12.00, descricao: 'Latte com calda de caramelo.' },
  { id: 15, nome: 'Mocha Branco', estilo: 'Mocha', nota: 8.9, preco: 13.00, descricao: 'Mocha preparado com chocolate branco.' }
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendText(res, status, text, contentType) {
  res.writeHead(status, {
    'Content-Type': contentType || 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text)
  });
  res.end(text);
}

function handleApi(req, res, pathname) {
  if (pathname === '/api/cafes') {
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end();
      return;
    }
    sendJson(res, 200, cafes);
    return;
  }

  const match = pathname.match(/^\/api\/cafes\/([^/]+)\/?$/);
  if (match) {
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end();
      return;
    }
    let raw = match[1];
    let id;
    try {
      id = Number(decodeURIComponent(raw));
    } catch (e) {
      sendJson(res, 400, { error: 'id inválido' });
      return;
    }
    if (!Number.isInteger(id)) {
      sendJson(res, 400, { error: 'id inválido' });
      return;
    }
    const cafe = cafes.find((c) => c.id === id);
    if (!cafe) {
      sendJson(res, 404, { error: 'café não encontrado' });
      return;
    }
    sendJson(res, 200, cafe);
    return;
  }

  sendJson(res, 404, { error: 'rota não encontrada' });
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (e) {
    sendText(res, 400, 'Bad Request');
    return;
  }
  if (decoded.includes('\0')) {
    sendText(res, 400, 'Bad Request');
    return;
  }

  const publicRoot = path.resolve(PUBLIC_DIR);
  let relative = decoded;
  if (relative === '/') relative = '/index.html';
  const filePath = path.resolve(publicRoot, '.' + relative);

  if (filePath !== publicRoot && !filePath.startsWith(publicRoot + path.sep)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      sendText(res, 404, 'Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        sendText(res, 500, 'Internal Server Error');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': data.length
      });
      res.end(data);
    });
  });
}

function requestHandler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  if (pathname.startsWith('/api/')) {
    handleApi(req, res, pathname);
    return;
  }
  serveStatic(req, res, pathname);
}

function createServer() {
  return http.createServer(requestHandler);
}

module.exports = { createServer, PORT, cafes };

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log('Servidor rodando em http://localhost:' + PORT);
  });
}
