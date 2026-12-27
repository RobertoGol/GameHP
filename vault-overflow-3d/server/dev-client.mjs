// Dev-сервер без зависимостей: раздаёт статику клиента и проксирует /ws
// на игровой WebSocket-сервер (запускает его дочерним процессом).
// Один процесс = вся игра: `npm run dev` из папки vault-overflow-3d/.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const CLIENT_PORT = Number(process.env.CLIENT_PORT) || 3000;
const GAME_PORT = Number(process.env.PORT) || 8080;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.vert': 'text/plain; charset=utf-8',
  '.frag': 'text/plain; charset=utf-8'
};

const gameServer = spawn(process.execPath, [join(ROOT, 'server', 'server.js')], {
  stdio: 'inherit',
  env: process.env
});

const staticServer = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/ws') {
      res.writeHead(426).end('WebSocket upgrade required');
      return;
    }
    const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
    const filePath = normalize(join(ROOT, rel));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

staticServer.on('upgrade', (req, socket) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname !== '/ws') {
    socket.destroy();
    return;
  }
  const upstream = net.connect(GAME_PORT, '127.0.0.1', () => {
    const headers = req.rawHeaders;
    let head = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
    for (let i = 0; i < headers.length; i += 2) head += `${headers[i]}: ${headers[i + 1]}\r\n`;
    upstream.write(`${head}\r\n`);
    socket.pipe(upstream);
    upstream.pipe(socket);
  });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

function shutdown(code = 0) {
  gameServer.kill();
  staticServer.close(() => process.exit(code));
  setTimeout(() => process.exit(code), 500).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
gameServer.on('exit', (code) => {
  if (code !== null && code !== 0) shutdown(code);
});

function openBrowser(url) {
  if (process.env.VAULT_NO_OPEN) return;
  const onWin = process.platform === 'win32';
  const cmd = process.platform === 'darwin' ? 'open' : onWin ? 'rundll32' : 'xdg-open';
  const args = onWin ? ['url.dll,FileProtocolHandler', url] : [url];
  try {
    const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
    child.on('error', () => {}); // нет xdg-open/браузера — не падаем, адрес уже напечатан
    child.unref();
  } catch {
    // Игнорируем: пользователь откроет адрес вручную.
  }
}

staticServer.listen(CLIENT_PORT, '0.0.0.0', () => {
  console.log(`[DEV] Игра: http://localhost:${CLIENT_PORT} — откройте этот адрес в браузере (Ctrl+C — остановить)`);
  console.log(`[DEV] Client http://0.0.0.0:${CLIENT_PORT}  /ws -> 127.0.0.1:${GAME_PORT}`);
  openBrowser(`http://localhost:${CLIENT_PORT}`);
});
