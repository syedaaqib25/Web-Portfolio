'use strict';

// Local preview only. Serve the public site and the same /api/chat handler as Vercel.
const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');
const chat = require('./api/chat.js');

const port = 8765;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf', '.vcf': 'text/vcard'
};

http.createServer(async (req, res) => {
  const host = req.headers.host;
  if (host !== '127.0.0.1:' + port && host !== 'localhost:' + port) {
    res.writeHead(403).end();
    return;
  }
  const route = req.url.split('?')[0];
  if (route === '/api/chat') {
    if (req.headers.origin && req.headers.origin !== 'http://' + host) {
      res.writeHead(403).end();
      return;
    }
    return chat(req, res);
  }

  const file = route === '/' ? '/index.html' : route;
  const isPublic = ['/index.html', '/script.js', '/styles.css'].includes(file) ||
    /^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:ttf|svg|png|jpeg|pdf|vcf)$/.test(file);
  if (!isPublic || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }

  try {
    const bytes = await readFile(path.join(__dirname, file));
    res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Portfolio preview at http://127.0.0.1:' + port + '/');
});
