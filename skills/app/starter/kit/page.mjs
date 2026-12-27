// Hands out what's in the "public" folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const pages = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'public');
const kinds = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
export function page(url, res) {
  let f = path.join(pages, path.normalize(decodeURIComponent(url.pathname)));
  if (!f.startsWith(pages)) f = pages;
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.extname(f) ? '' : path.join(pages, 'index.html');
  if (!f) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'content-type': kinds[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(fs.readFileSync(f));
}
