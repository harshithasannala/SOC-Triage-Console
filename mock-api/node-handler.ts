import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, join } from 'node:path';
import type { ApiErrorBody, Database } from '../shared/types';
import { createMockApi } from './core/api';

const MAX_BODY_BYTES = 5 * 1024 * 1024;

/** One JSON object per line, so the log can be read by people and by log tools. */
export function log(level: 'info' | 'error', event: string, details: Record<string, unknown> = {}) {
  console[level](JSON.stringify({ time: new Date().toISOString(), level, event, ...details }));
}

function loadSaved(file: string): Database | null {
  if (!existsSync(file)) return null;
  try {
    const saved = JSON.parse(readFileSync(file, 'utf8')) as Database;
    if (Array.isArray(saved.alerts) && Array.isArray(saved.cases) && Array.isArray(saved.analysts)) return saved;
    throw new Error('The file does not contain alerts, cases and analysts.');
  } catch (error) {
    // Keep the unreadable file so nothing is lost, and start from the sample data.
    const backup = `${file}.unreadable-${Date.now()}`;
    renameSync(file, backup);
    log('error', 'saved_data_unreadable', { file, backup, reason: String(error) });
    return null;
  }
}

function saveTo(file: string, db: Database) {
  mkdirSync(dirname(file), { recursive: true });
  // Write to a second file first, so a crash during the write cannot damage the saved data.
  writeFileSync(`${file}.tmp`, JSON.stringify(db));
  renameSync(`${file}.tmp`, file);
}

async function readBody(request: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    // Read an oversized body to the end without keeping it, so the answer can still be delivered.
    if (size <= MAX_BODY_BYTES) chunks.push(chunk);
  }
  if (size > MAX_BODY_BYTES) return null;
  return Buffer.concat(chunks).toString('utf8');
}

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

const failure = (code: string, message: string): ApiErrorBody => ({ error: { code, message } });

/** Connects the mock API to Node's HTTP server. Used by "npm start" and by the Vite development server. */
export function createNodeHandler(root: string, dataFile = process.env.DATA_FILE || join(root, 'data', 'state.json')) {
  const seed = JSON.parse(readFileSync(join(root, 'mock-api', 'seed', 'database.json'), 'utf8')) as Database;
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };

  const api = createMockApi({
    seed,
    saved: loadSaved(dataFile),
    save: (db) => saveTo(dataFile, db),
    mode: 'server',
    version,
    onUnexpectedError: (error) =>
      log('error', 'unexpected_error', { message: String(error), stack: error instanceof Error ? error.stack : null }),
  });

  /** Expects request URLs that start with /api. */
  return async (request: IncomingMessage, response: ServerResponse) => {
    const started = performance.now();
    const method = request.method ?? 'GET';
    const url = new URL(request.url ?? '/', 'http://localhost');
    const finish = (status: number, body: unknown) => {
      send(response, status, body);
      const durationMs = Math.round(performance.now() - started);
      log(status >= 500 ? 'error' : 'info', 'request', { method, path: url.pathname, status, durationMs });
    };

    try {
      const text = await readBody(request);
      if (text === null) {
        finish(413, failure('too_large', 'The request is larger than 5 MB. Split the file and try again.'));
        return;
      }
      let body: unknown;
      try {
        body = text ? JSON.parse(text) : undefined;
      } catch {
        finish(400, failure('invalid_json', 'The request body is not valid JSON.'));
        return;
      }
      const actorId = request.headers['x-analyst-id'];
      const result = await api.handle({
        method,
        path: url.pathname.replace(/^\/api/, ''),
        query: url.searchParams,
        body,
        actorId: typeof actorId === 'string' ? actorId : null,
      });
      finish(result.status, result.body);
    } catch (error) {
      log('error', 'request_failed', { message: String(error) });
      if (!response.headersSent) finish(500, failure('internal_error', 'The alert service had an unexpected problem.'));
    }
  };
}
