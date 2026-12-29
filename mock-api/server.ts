/** Serves the built console and the mock API from one address. Started by "npm start". */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createNodeHandler, log } from './node-handler';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicFolder = resolve(root, 'dist');
const port = Number(process.env.PORT || 4180);
/** Only this computer can connect by default, because the mock API has no sign-in. */
const host = process.env.HOST || '127.0.0.1';

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`PORT must be a number from 1 to 65535. It is set to "${process.env.PORT}".`);
  process.exit(1);
}
if (!existsSync(join(publicFolder, 'index.html'))) {
  console.error('The console has not been built yet. Run "npm start", which builds it first.');
  process.exit(1);
}

const handleApi = createNodeHandler(root);

/** Returns the file for a URL path, or null if it is missing or outside the public folder. */
function findFile(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const file = resolve(publicFolder, `.${decoded === '/' ? '/index.html' : decoded}`);
  if (!file.startsWith(publicFolder + sep)) return null;
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    void handleApi(request, response);
    return;
  }
  const file = findFile(pathname);
  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Page not found');
    return;
  }
  response.writeHead(200, {
    'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  });
  createReadStream(file).pipe(response);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Close the other program or set PORT to another number.`);
  } else {
    console.error(`The server could not start: ${error.message}`);
  }
  process.exit(1);
});

server.listen(port, host, () => {
  log('info', 'started', { port, host });
  console.log(`\n  SOC triage console is ready: http://localhost:${port}\n  Press Ctrl+C to stop.\n`);
});
