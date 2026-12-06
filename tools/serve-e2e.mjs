// Serve only the generated single-file app for Playwright; no development server or API.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../dist/ks-learn.html', import.meta.url));
createServer((req, res) => {
  if (req.method !== 'GET' || !['/', '/ks-learn.html'].includes(new URL(req.url, 'http://test').pathname)) {
    res.writeHead(404); return res.end();
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(html);
}).listen(4173, '127.0.0.1', () => console.log('Playwright fixture server listening on 4173'));
