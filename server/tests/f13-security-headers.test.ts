/**
 * F-13 Product hardening: HTTP security headers (HARD-001).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-001, AC-73, NFR-09).
 * Contract: docs/sprints/sprint-3/api-spec.md §4.2, docs/features/sprint-3-f13-product-hardening.md v1.1 D-1.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request, { type Response } from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/db';

const EXPECTED_CSP =
  "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";
const EXPECTED_HSTS = 'max-age=15552000; includeSubDomains';

let fixtureDir: string;
const originalNodeEnv = process.env.NODE_ENV;

async function clearLoginThrottleIfExists(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe('DELETE FROM "LoginThrottle"');
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (!message.includes('42P01') && !message.includes('does not exist')) {
      throw err;
    }
  }
}

function expectBaseSecurityHeaders(res: Response): void {
  expect(res.headers['content-security-policy']).toBe(EXPECTED_CSP);
  expect(res.headers['x-content-type-options']).toBe('nosniff');
  expect(res.headers['referrer-policy']).toBe('no-referrer');
  expect(res.headers['x-frame-options']).toBe('DENY');
  expect(res.headers['x-powered-by']).toBeUndefined();
}

describe('F-13 HARD-001: Security response headers on every route (AC-73, NFR-09)', () => {
  beforeAll(async () => {
    await prisma.$queryRaw`SELECT 1`;
    fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qms-f13-headers-'));
    fs.writeFileSync(
      path.join(fixtureDir, 'index.html'),
      '<!doctype html><html><head><title>QMS</title></head><body><div id="root"></div></body></html>'
    );
  });

  afterEach(async () => {
    process.env.NODE_ENV = originalNodeEnv;
    await clearLoginThrottleIfExists();
  });

  afterAll(async () => {
    process.env.NODE_ENV = originalNodeEnv;
    if (fixtureDir) {
      fs.rmSync(fixtureDir, { recursive: true, force: true });
    }
    await clearLoginThrottleIfExists();
    await prisma.$disconnect();
  });

  describe('Non-production (NODE_ENV=test): exact NFR-09 headers and NO HSTS', () => {
    it('GET / returns exact NFR-09 headers, no X-Powered-By, and no HSTS', async () => {
      process.env.NODE_ENV = 'test';
      const testApp = createApp({ nodeEnv: 'test' });

      const res = await request(testApp).get('/');

      expectBaseSecurityHeaders(res);
      expect(res.headers['strict-transport-security']).toBeUndefined();
    });

    it('GET /api/health returns 200 with exact NFR-09 headers, no X-Powered-By, and no HSTS', async () => {
      process.env.NODE_ENV = 'test';
      const testApp = createApp({ nodeEnv: 'test' });

      const res = await request(testApp).get('/api/health');

      expect(res.status).toBe(200);
      expectBaseSecurityHeaders(res);
      expect(res.headers['strict-transport-security']).toBeUndefined();
    });

    it('POST /api/auth/login (401) returns exact NFR-09 headers, no X-Powered-By, and no HSTS', async () => {
      process.env.NODE_ENV = 'test';
      const testApp = createApp({ nodeEnv: 'test' });

      const res = await request(testApp)
        .post('/api/auth/login')
        .send({ email: 'hard001-invalid@example.com', password: 'wrong-password' });

      expect(res.status).toBe(401);
      expectBaseSecurityHeaders(res);
      expect(res.headers['strict-transport-security']).toBeUndefined();
    });

    it('GET /api/does-not-exist (404) returns exact NFR-09 headers, no X-Powered-By, and no HSTS', async () => {
      process.env.NODE_ENV = 'test';
      const testApp = createApp({ nodeEnv: 'test' });

      const res = await request(testApp).get('/api/does-not-exist');

      expect(res.status).toBe(404);
      expectBaseSecurityHeaders(res);
      expect(res.headers['strict-transport-security']).toBeUndefined();
    });

    it('NODE_ENV=development also omits Strict-Transport-Security', async () => {
      process.env.NODE_ENV = 'development';
      const devApp = createApp({ nodeEnv: 'development' });

      const res = await request(devApp).get('/api/health');

      expect(res.status).toBe(200);
      expectBaseSecurityHeaders(res);
      expect(res.headers['strict-transport-security']).toBeUndefined();
    });
  });

  describe('Production (NODE_ENV=production): exact NFR-09 headers INCLUDING HSTS', () => {
    it('all four routes include Strict-Transport-Security: max-age=15552000; includeSubDomains', async () => {
      process.env.NODE_ENV = 'production';
      const prodApp = createApp({ nodeEnv: 'production', clientDist: fixtureDir });

      const rootRes = await request(prodApp).get('/');
      expect(rootRes.status).toBe(200);
      expectBaseSecurityHeaders(rootRes);
      expect(rootRes.headers['strict-transport-security']).toBe(EXPECTED_HSTS);

      const healthRes = await request(prodApp).get('/api/health');
      expect(healthRes.status).toBe(200);
      expectBaseSecurityHeaders(healthRes);
      expect(healthRes.headers['strict-transport-security']).toBe(EXPECTED_HSTS);

      const login401Res = await request(prodApp)
        .post('/api/auth/login')
        .send({ email: 'hard001-prod-invalid@example.com', password: 'wrong-password' });
      expect(login401Res.status).toBe(401);
      expectBaseSecurityHeaders(login401Res);
      expect(login401Res.headers['strict-transport-security']).toBe(EXPECTED_HSTS);

      const notFoundRes = await request(prodApp).get('/api/does-not-exist');
      expect(notFoundRes.status).toBe(404);
      expectBaseSecurityHeaders(notFoundRes);
      expect(notFoundRes.headers['strict-transport-security']).toBe(EXPECTED_HSTS);
    });
  });
});
