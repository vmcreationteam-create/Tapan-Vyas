// Serves dist the way Vercel does: clean URLs, a real 404 and vercel.json's headers.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml',
  webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2', mp4: 'video/mp4',
  xml: 'application/xml', txt: 'text/plain', webmanifest: 'application/manifest+json',
};
const { headers } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const siteHeaders = Object.fromEntries(
  headers.find((rule) => rule.source === '/(.*)').headers.map(({ key, value }) => [key, value]),
);
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile();

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const base = path.join('dist', decodeURIComponent(pathname));
  const found = [base, path.join(base, 'index.html')].find(isFile);
  const file = found ?? path.join('dist', '404.html');
  res.writeHead(found ? 200 : 404, {
    ...siteHeaders,
    'Content-Type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream',
  });
  fs.createReadStream(file).pipe(res);
}).listen(4802, '127.0.0.1');
