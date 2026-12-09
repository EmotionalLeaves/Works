// Serves dist/ the way GitHub Pages does, with gzip on text files, so a local
// Lighthouse run matches production. Without compression Lighthouse reports a
// phantom "enable text compression" saving and marks the score down for it.
// Run: `node scripts/serve.mjs [port] [dir]`  then open http://localhost:8137
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const port = Number(process.argv[2]) || 8137;
const ROOT = path.resolve(process.argv[3] || 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.ics': 'text/calendar',
  '.webmanifest': 'application/manifest+json',
};
const COMPRESS = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt', '.webmanifest']);

http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  let file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('No'); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    const alt = path.join(ROOT, rel, 'index.html');
    file = fs.existsSync(alt) ? alt : path.join(ROOT, '404.html');
  }
  if (!fs.existsSync(file)) { res.writeHead(404).end('Not found'); return; }
  const ext = path.extname(file);
  let body = fs.readFileSync(file);
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=600' };
  if (COMPRESS.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    body = zlib.gzipSync(body, { level: 9 });
    headers['Content-Encoding'] = 'gzip';
  }
  headers['Content-Length'] = body.length;
  res.writeHead(file.endsWith('404.html') ? 404 : 200, headers).end(body);
}).listen(port, () => console.log(`Serving ${ROOT} with gzip on http://localhost:${port}`));
