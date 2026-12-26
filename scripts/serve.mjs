#!/usr/bin/env node
/**
 * 本地开发服务器（零依赖）：
 * - 启动时自动生成 content/manifest.json
 * - 监听 content/ 目录变化，自动重建索引
 *
 * 用法：npm run dev  或  node scripts/serve.mjs [port]
 */
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, watch } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildManifest } from './build-manifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const PORT = Number(process.env.PORT || process.argv[2] || 8000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.zip': 'application/zip',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method Not Allowed');
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return send(res, 400, 'Bad Request');
  }

  if (pathname.endsWith('/')) pathname += 'index.html';
  const filePath = path.resolve(ROOT, `.${pathname}`);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    return send(res, 403, 'Forbidden');
  }

  try {
    let info = await stat(filePath);
    if (info.isDirectory()) {
      const indexPath = path.join(filePath, 'index.html');
      info = await stat(indexPath);
      return serveFile(indexPath, info, req, res);
    }
    return serveFile(filePath, info, req, res);
  } catch {
    return send(res, 404, '404 Not Found');
  }
});

function serveFile(filePath, info, req, res) {
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': info.size,
    'Cache-Control': 'no-store',
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  createReadStream(filePath).pipe(res);
}

async function startWatching() {
  let timer = null;
  let watcher;
  try {
    watcher = watch(CONTENT_DIR, { recursive: true });
    for await (const event of watcher) {
      const filename = String(event.filename || '');
      if (filename === 'manifest.json') continue;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          await buildManifest();
        } catch (err) {
          console.error(`✗ 索引重建失败：${err.message}`);
        }
      }, 150);
    }
  } catch (err) {
    console.warn(`! 无法监听 content 目录变化：${err.message}`);
  }
}

await buildManifest();

server.listen(PORT, () => {
  console.log(`\n  海外伙伴资源中心 · 本地预览已启动`);
  console.log(`  ➜  http://localhost:${PORT}`);
  console.log(`  ➜  按 Ctrl+C 停止，修改 content/ 下的 Markdown 会自动刷新索引\n`);
  startWatching();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`✗ 端口 ${PORT} 已被占用，请换一个端口：npm run dev -- 8080`);
  } else {
    console.error(`✗ 服务启动失败：${err.message}`);
  }
  process.exit(1);
});
