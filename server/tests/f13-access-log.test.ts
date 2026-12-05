/**
 * F-13 Product hardening: Structured JSON access logs & secret hygiene (HARD-003).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-003, AC-74, NFR-13, BR-33, NFR-01).
 * Contract: docs/srs.md §5 BR-33, §10.6 AC-74; docs/features/sprint-3-f13-product-hardening.md v1.1 D-4.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/db';
import {
  CUSTOMER1,
  OPEN_QUEUE_ID,
  SEED_PASSWORD,
  getSetCookie,
  resetAndSeed,
} from './helpers/auth';

const ALLOWED_LOG_KEYS = new Set([
  'timestamp',
  'requestId',
  'method',
  'path',
  'status',
  'durationMs',
]);

interface AccessLogRecord {
  timestamp?: string;
  requestId: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
}

const originalNodeEnv = process.env.NODE_ENV;
let capturedLogs: string[] = [];
let capturedErrors: string[] = [];

function captureNextRequestLogs(): void {
  capturedLogs = [];
  capturedErrors = [];
}

function parseSingleAccessLog(lines: string[]): AccessLogRecord {
  expect(lines, 'each HTTP request must emit exactly one access log line').toHaveLength(1);
  const raw = lines[0];
  expect(raw, 'access log line must be a single line with no embedded newline').not.toContain('\n');

  let parsed: unknown;
  expect(() => {
    parsed = JSON.parse(raw);
  }, `access log line must be valid JSON, received: ${raw}`).not.toThrow();

  expect(parsed).toBeTypeOf('object');
  expect(parsed).not.toBeNull();
  const record = parsed as Record<string, unknown>;

  for (const key of Object.keys(record)) {
    expect(
      ALLOWED_LOG_KEYS.has(key),
      `unexpected non-allow-listed field "${key}" in access log: ${raw}`
    ).toBe(true);
  }

  expect(typeof record.requestId, `requestId must be a string: ${raw}`).toBe('string');
  expect((record.requestId as string).length, `requestId must be non-empty: ${raw}`).toBeGreaterThan(0);
  expect(typeof record.method, `method must be a string: ${raw}`).toBe('string');
  expect(typeof record.path, `path must be a string: ${raw}`).toBe('string');
  expect(typeof record.status, `status must be a number: ${raw}`).toBe('number');
  expect(Number.isInteger(record.status), `status must be an integer: ${raw}`).toBe(true);
  expect(typeof record.durationMs, `durationMs must be a number: ${raw}`).toBe('number');
  expect(Number.isFinite(record.durationMs), `durationMs must be finite: ${raw}`).toBe(true);
  expect(record.durationMs as number, `durationMs must be non-negative: ${raw}`).toBeGreaterThanOrEqual(0);

  if (record.timestamp !== undefined) {
    expect(typeof record.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(record.timestamp as string))).toBe(false);
  }

  return record as unknown as AccessLogRecord;
}

describe('F-13 HARD-003: Structured JSON access logs & secret hygiene (AC-74, NFR-13, BR-33)', () => {
  beforeAll(async () => {
    await resetAndSeed();
  });

  beforeEach(() => {
    process.env.NODE_ENV = 'development';
    capturedLogs = [];
    capturedErrors = [];

    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      capturedLogs.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' '));
    });
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      capturedErrors.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' '));
    });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    process.env.NODE_ENV = originalNodeEnv;
    await prisma.loginThrottle.deleteMany({});
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    process.env.NODE_ENV = originalNodeEnv;
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('emits one valid JSON line with allow-listed fields and accurate status codes across 200, 401, and 404', async () => {
    const testApp = createApp({ nodeEnv: 'development' });

    // 200 OK
    captureNextRequestLogs();
    const healthRes = await request(testApp).get('/api/health');
    expect(healthRes.status).toBe(200);
    const healthLog = parseSingleAccessLog(capturedLogs);
    expect(healthLog.method).toBe('GET');
    expect(healthLog.path).toBe('/api/health');
    expect(healthLog.status).toBe(200);
    expect(healthLog.requestId).toBe(healthRes.headers['x-request-id']);

    // 401 UNAUTHORIZED (also checks error.requestId correlation)
    captureNextRequestLogs();
    const unauthRes = await request(testApp).get('/api/me/queue-entries');
    expect(unauthRes.status).toBe(401);
    const unauthLog = parseSingleAccessLog(capturedLogs);
    expect(unauthLog.method).toBe('GET');
    expect(unauthLog.path).toBe('/api/me/queue-entries');
    expect(unauthLog.status).toBe(401);
    expect(unauthLog.requestId).toBe(unauthRes.headers['x-request-id']);
    expect(unauthLog.requestId).toBe(unauthRes.body.error.requestId);

    // 404 RESOURCE_NOT_FOUND with caller-supplied safe X-Request-Id
    captureNextRequestLogs();
    const customRequestId = 'hard003-trace-404-check';
    const notFoundRes = await request(testApp)
      .get('/api/does-not-exist')
      .set('X-Request-Id', customRequestId);
    expect(notFoundRes.status).toBe(404);
    const notFoundLog = parseSingleAccessLog(capturedLogs);
    expect(notFoundLog.method).toBe('GET');
    expect(notFoundLog.path).toBe('/api/does-not-exist');
    expect(notFoundLog.status).toBe(404);
    expect(notFoundLog.requestId).toBe(customRequestId);
    expect(notFoundLog.requestId).toBe(notFoundRes.headers['x-request-id']);
    expect(notFoundLog.requestId).toBe(notFoundRes.body.error.requestId);
  });

  it('strips query strings completely from logged path and never leaks query parameters', async () => {
    const testApp = createApp({ nodeEnv: 'development' });

    captureNextRequestLogs();
    const res200 = await request(testApp).get('/api/health?secret=abc&token=xyz');
    expect(res200.status).toBe(200);
    expect(capturedLogs).toHaveLength(1);
    const raw200 = capturedLogs[0];
    const parsed200 = JSON.parse(raw200) as Record<string, unknown>;
    expect(parsed200.path).toBe('/api/health');
    expect(raw200).not.toContain('secret=abc');
    expect(raw200).not.toContain('token=xyz');
    expect(raw200).not.toContain('?');
    parseSingleAccessLog(capturedLogs);

    captureNextRequestLogs();
    const res404 = await request(testApp).get('/api/unknown-endpoint?apiKey=qs-sentinel-secret-999');
    expect(res404.status).toBe(404);
    expect(capturedLogs).toHaveLength(1);
    const raw404 = capturedLogs[0];
    const parsed404 = JSON.parse(raw404) as Record<string, unknown>;
    expect(parsed404.path).toBe('/api/unknown-endpoint');
    expect(raw404).not.toContain('qs-sentinel-secret-999');
    expect(raw404).not.toContain('?');
    const log404 = parseSingleAccessLog(capturedLogs);
    expect(log404.status).toBe(404);
  });

  it('logs numeric non-negative durationMs and numeric status field (not string duration or statusCode)', async () => {
    const testApp = createApp({ nodeEnv: 'development' });

    captureNextRequestLogs();
    const res = await request(testApp).get('/api/health');
    expect(res.status).toBe(200);
    expect(capturedLogs).toHaveLength(1);
    const parsed = JSON.parse(capturedLogs[0]) as Record<string, unknown>;
    expect(typeof parsed.durationMs).toBe('number');
    expect(parsed.durationMs as number).toBeGreaterThanOrEqual(0);
    expect(parsed.status).toBe(200);
    expect(parsed).not.toHaveProperty('statusCode');
  });

  it('never logs plaintext passwords, password hashes, session cookies, CSRF tokens, or Authorization headers (BR-33)', async () => {
    const testApp = createApp({ nodeEnv: 'development' });
    const sentinelWrongPassword = 'SentinelWrongPassword#98765!';
    const sentinelBearer = 'SentinelBearerToken#555444333';

    const dbUser = await prisma.user.findUniqueOrThrow({
      where: { email: CUSTOMER1.email },
      select: { passwordHash: true },
    });

    const allLogLines: string[] = [];
    const allErrorLines: string[] = [];

    // 1. Failed login (401) carrying sentinel password and Authorization header
    captureNextRequestLogs();
    const failedLoginRes = await request(testApp)
      .post('/api/auth/login')
      .set('Authorization', `Bearer ${sentinelBearer}`)
      .send({ email: CUSTOMER1.email, password: sentinelWrongPassword });
    expect(failedLoginRes.status).toBe(401);
    const failedLog = parseSingleAccessLog(capturedLogs);
    expect(failedLog.method).toBe('POST');
    expect(failedLog.path).toBe('/api/auth/login');
    expect(failedLog.status).toBe(401);
    expect(failedLog.requestId).toBe(failedLoginRes.headers['x-request-id']);
    expect(failedLog.requestId).toBe(failedLoginRes.body.error.requestId);
    allLogLines.push(...capturedLogs);
    allErrorLines.push(...capturedErrors);

    // 2. Successful login (200)
    captureNextRequestLogs();
    const okLoginRes = await request(testApp)
      .post('/api/auth/login')
      .send({ email: CUSTOMER1.email, password: SEED_PASSWORD });
    expect(okLoginRes.status).toBe(200);
    const okLog = parseSingleAccessLog(capturedLogs);
    expect(okLog.method).toBe('POST');
    expect(okLog.path).toBe('/api/auth/login');
    expect(okLog.status).toBe(200);
    expect(okLog.requestId).toBe(okLoginRes.headers['x-request-id']);
    allLogLines.push(...capturedLogs);
    allErrorLines.push(...capturedErrors);

    const sessionCookie = getSetCookie(okLoginRes, 'qms_session');
    const csrfCookie = getSetCookie(okLoginRes, 'qms_csrf');
    expect(sessionCookie?.value).toBeTruthy();
    expect(csrfCookie?.value).toBeTruthy();
    const sessionValue = sessionCookie!.value;
    const csrfValue = csrfCookie!.value;
    const cookieHeader = `qms_session=${sessionValue}; qms_csrf=${csrfValue}`;

    // 3. Authenticated read with session cookie + CSRF header + Authorization header
    captureNextRequestLogs();
    const meRes = await request(testApp)
      .get('/api/auth/me')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfValue)
      .set('Authorization', `Bearer ${sentinelBearer}`);
    expect(meRes.status).toBe(200);
    const meLog = parseSingleAccessLog(capturedLogs);
    expect(meLog.method).toBe('GET');
    expect(meLog.path).toBe('/api/auth/me');
    expect(meLog.status).toBe(200);
    allLogLines.push(...capturedLogs);
    allErrorLines.push(...capturedErrors);

    // 4. Authenticated CSRF-protected mutation (join queue)
    captureNextRequestLogs();
    const joinRes = await request(testApp)
      .post(`/api/queues/${OPEN_QUEUE_ID}/entries`)
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfValue);
    expect(joinRes.status).toBe(201);
    const joinLog = parseSingleAccessLog(capturedLogs);
    expect(joinLog.method).toBe('POST');
    expect(joinLog.path).toBe(`/api/queues/${OPEN_QUEUE_ID}/entries`);
    expect(joinLog.status).toBe(201);
    allLogLines.push(...capturedLogs);
    allErrorLines.push(...capturedErrors);

    // 5. Authenticated logout
    captureNextRequestLogs();
    const logoutRes = await request(testApp)
      .post('/api/auth/logout')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfValue);
    expect(logoutRes.status).toBe(200);
    const logoutLog = parseSingleAccessLog(capturedLogs);
    expect(logoutLog.method).toBe('POST');
    expect(logoutLog.path).toBe('/api/auth/logout');
    expect(logoutLog.status).toBe(200);
    allLogLines.push(...capturedLogs);
    allErrorLines.push(...capturedErrors);

    // Secret hygiene assertions across every emitted log and error line
    const combinedOutput = [...allLogLines, ...allErrorLines].join('\n');
    expect(combinedOutput).not.toContain(sentinelWrongPassword);
    expect(combinedOutput).not.toContain(SEED_PASSWORD);
    expect(combinedOutput).not.toContain(dbUser.passwordHash);
    expect(combinedOutput).not.toContain('$2b$');
    expect(combinedOutput).not.toContain('$2a$');
    expect(combinedOutput).not.toContain(sessionValue);
    expect(combinedOutput).not.toContain(csrfValue);
    expect(combinedOutput).not.toContain(sentinelBearer);
    expect(combinedOutput).not.toContain('qms_session');
    expect(combinedOutput).not.toContain('qms_csrf');
  });
});
