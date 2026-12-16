/**
 * 本地预览 `out/` 的极简静态服务器。
 * 因为站点默认部署在子路径 /Blog 下，直接 `serve out` 会找不到资源；
 * 这个脚本会把 `out/` 挂载到 NEXT_PUBLIC_BASE_PATH（默认 /Blog）下，并支持 404.html。
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'out');
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Blog';
const port = Number(process.env.PORT ?? 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
};

if (!fs.existsSync(outDir)) {
  console.error('out/ not found. Run `npm run build` first.');
  process.exit(1);
}

const notFoundPage = path.join(outDir, '404.html');

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }

  if (prefix && (pathname === '/' || pathname === prefix)) {
    res.writeHead(302, { Location: `${prefix}/` }).end();
    return;
  }

  let relative = pathname;
  if (prefix) {
    if (!pathname.startsWith(`${prefix}/`)) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.existsSync(notFoundPage) ? fs.readFileSync(notFoundPage) : '404');
      return;
    }
    relative = pathname.slice(prefix.length);
  }

  let filePath = path.resolve(outDir, `.${relative}`);
  if (!filePath.startsWith(outDir)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.existsSync(notFoundPage) ? fs.readFileSync(notFoundPage) : '404');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Preview ready: http://127.0.0.1:${port}${prefix}/`);
});
