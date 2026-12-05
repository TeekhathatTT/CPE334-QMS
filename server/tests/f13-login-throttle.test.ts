/**
 * F-13 Product hardening: Login throttling API + PostgreSQL integration tests (HARD-004, HARD-005).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-004, HARD-005, AC-75, FR-31, NFR-10).
 * Contract: docs/sprints/sprint-3/api-spec.md §4.1, docs/features/sprint-3-f13-product-hardening.md v1.1 D-2, D-3.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Server } from 'http';
import request, { type Response } from 'supertest';
import { app, createApp } from '../src/app';
import { prisma } from '../src/db';
import { CUSTOMER1, CUSTOMER2, OPERATOR1, SEED_PASSWORD, resetAndSeed } from './helpers/auth';

const RATE_LIMITED_MESSAGE = 'Too many sign-in attempts. Try again later.';
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password.';

async function clearLoginThrottle(): Promise<void> {
  await prisma.loginThrottle.deleteMany({});
}

async function backdateThrottleWindows(minutesAgo: number): Promise<void> {
  const expiredAt = new Date(Date.now() - minutesAgo * 60_000);
  await prisma.loginThrottle.updateMany({ data: { windowStart: expiredAt } });
}

function expectUnauthorized(res: Response): void {
  expect(res.status).toBe(401);
  expect(res.body).toEqual({
    error: {
      code: 'UNAUTHORIZED',
      message: INVALID_CREDENTIALS_MESSAGE,
      requestId: expect.any(String),
    },
  });
  expect(res.headers['set-cookie']).toBeUndefined();
}

function expectRateLimited(res: Response): void {
  expect(res.status).toBe(429);
  expect(res.body).toEqual({
    error: {
      code: 'RATE_LIMITED',
      message: RATE_LIMITED_MESSAGE,
      requestId: expect.any(String),
    },
  });
  expect(res.headers['set-cookie']).toBeUndefined();

  const retryAfterRaw = res.headers['retry-after'];
  expect(retryAfterRaw).toBeDefined();
  expect(String(retryAfterRaw)).toMatch(/^\d+$/);
  const retryAfterSeconds = Number(retryAfterRaw);
  expect(retryAfterSeconds).toBeGreaterThan(0);
  expect(retryAfterSeconds).toBeLessThanOrEqual(900);
}

async function withListeningServer<T>(fn: (server: Server) => Promise<T>): Promise<T> {
  const server = app.listen(0);
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  try {
    return await fn(server);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

describe('F-13 HARD-004 & HARD-005: Login throttling (real PostgreSQL, AC-75, FR-31, NFR-10)', () => {
  beforeAll(async () => {
    await prisma.$queryRaw`SELECT 1`;
    await resetAndSeed();
  });

  beforeEach(async () => {
    await prisma.session.deleteMany({});
    await clearLoginThrottle();
  });

  afterEach(async () => {
    await prisma.session.deleteMany({});
    await clearLoginThrottle();
  });

  afterAll(async () => {
    await prisma.session.deleteMany({});
    await clearLoginThrottle();
    await prisma.$disconnect();
  });

  describe('HARD-004: Per-email throttling, window expiry, and reset on success', () => {
    it('5 failures -> 6th attempt with correct password returns 429 + Retry-After + no cookie; after window expiry login succeeds and resets counter', async () => {
      const variants = [
        CUSTOMER1.email,
        '  Customer1@Example.COM ',
        CUSTOMER1.email.toUpperCase(),
        ` ${CUSTOMER1.email}`,
        CUSTOMER1.email,
      ];

      for (const emailVariant of variants) {
        const failed = await request(app)
          .post('/api/auth/login')
          .send({ email: emailVariant, password: 'wrong-password' });
        expectUnauthorized(failed);
      }

      // 6th attempt within the 15-minute window using the CORRECT password must still be throttled.
      const throttled = await request(app)
        .post('/api/auth/login')
        .send({ email: CUSTOMER1.email, password: SEED_PASSWORD });
      expectRateLimited(throttled);
      expect(await prisma.session.count()).toBe(0);

      // Simulate 15-minute window expiry by backdating windowStart > 15 minutes ago.
      await backdateThrottleWindows(16);

      // Next login with the correct password succeeds and resets/deletes the email:<normalized> counter.
      const recovered = await request(app)
        .post('/api/auth/login')
        .send({ email: CUSTOMER1.email, password: SEED_PASSWORD });
      expect(recovered.status).toBe(200);
      expect(recovered.body).toEqual({
        data: { user: { id: CUSTOMER1.id, email: CUSTOMER1.email, role: 'CUSTOMER' } },
      });
      expect(recovered.headers['set-cookie']).toBeDefined();

      // Fresh failed login after reset returns 401 (not 429).
      const freshFailure = await request(app)
        .post('/api/auth/login')
        .send({ email: CUSTOMER1.email, password: 'wrong-password-again' });
      expectUnauthorized(freshFailure);
    });

    it('fewer than 5 failures (3) followed by a valid login succeeds and resets the email counter to 0', async () => {
      for (let i = 0; i < 3; i++) {
        const failed = await request(app)
          .post('/api/auth/login')
          .send({ email: CUSTOMER2.email, password: 'wrong-password' });
        expectUnauthorized(failed);
      }

      const ok = await request(app)
        .post('/api/auth/login')
        .send({ email: CUSTOMER2.email, password: SEED_PASSWORD });
      expect(ok.status).toBe(200);
      expect(ok.headers['set-cookie']).toBeDefined();

      // If the email counter was properly deleted on success, 5 fresh failures must all return 401 before the 6th hits 429.
      for (let i = 0; i < 5; i++) {
        const failed = await request(app)
          .post('/api/auth/login')
          .send({ email: CUSTOMER2.email, password: 'wrong-password-after-reset' });
        expectUnauthorized(failed);
      }

      const sixth = await request(app)
        .post('/api/auth/login')
        .send({ email: CUSTOMER2.email, password: SEED_PASSWORD });
      expectRateLimited(sixth);
    });
  });

  describe('HARD-005: Unknown email parity, IP limit across emails, and persistence across restart', () => {
    it('unknown email follows the exact same 5 x 401 -> 6th 429 RATE_LIMITED sequence with Retry-After', async () => {
      const unknownEmail = 'does-not-exist.hard005@example.com';

      for (let i = 0; i < 5; i++) {
        const failed = await request(app)
          .post('/api/auth/login')
          .send({ email: unknownEmail, password: 'any-password' });
        expectUnauthorized(failed);
      }

      const sixth = await request(app)
        .post('/api/auth/login')
        .send({ email: unknownEmail, password: 'any-password' });
      expectRateLimited(sixth);
    });

    it(
      'IP limit triggers at the 21st failure across distinct emails (4 failures x 5 emails -> all 401, 21st -> 429)',
      async () => {
        // 5 distinct emails x 4 failures = 20 failures from the same IP; no single email reaches the 5-failure email limit.
        for (let emailIdx = 1; emailIdx <= 5; emailIdx++) {
          const email = `ip-throttle-${emailIdx}@example.com`;
          for (let attempt = 1; attempt <= 4; attempt++) {
            const failed = await request(app)
              .post('/api/auth/login')
              .send({ email, password: 'wrong-password' });
            expectUnauthorized(failed);
          }
        }

        // 21st attempt from the same IP must return 429 even with valid credentials for a different user (0 email failures).
        const twentyFirst = await request(app)
          .post('/api/auth/login')
          .send({ email: CUSTOMER1.email, password: SEED_PASSWORD });
        expectRateLimited(twentyFirst);
        expect(await prisma.session.count()).toBe(0);
      },
      30_000
    );

    it('throttle state survives an application restart (new Express app instance against the same PostgreSQL DB)', async () => {
      const appInstance1 = createApp();
      for (let i = 0; i < 5; i++) {
        const failed = await request(appInstance1)
          .post('/api/auth/login')
          .send({ email: OPERATOR1.email, password: 'wrong-password' });
        expectUnauthorized(failed);
      }

      // Fresh Express instance (no shared in-memory state), connected to the same PostgreSQL database.
      const appInstance2 = createApp();
      const afterRestart = await request(appInstance2)
        .post('/api/auth/login')
        .send({ email: OPERATOR1.email, password: SEED_PASSWORD });
      expectRateLimited(afterRestart);
      expect(await prisma.session.count()).toBe(0);
    });
  });

  describe('HARD-004 & HARD-005 concurrency: parallel failed login bursts cannot bypass limits', () => {
    it(
      'HARD-004: 10 concurrent wrong-password logins for the same email yield at most 5 x 401 and the rest 429 RATE_LIMITED (zero 500s)',
      async () => {
        await withListeningServer(async (server) => {
          const responses = await Promise.all(
            Array.from({ length: 10 }, () =>
              request(server)
                .post('/api/auth/login')
                .send({ email: CUSTOMER1.email, password: 'wrong-password' })
            )
          );

          const statuses = responses.map((res) => res.status);
          for (const status of statuses) {
            expect([401, 429], `Unexpected status ${status} in statuses=${JSON.stringify(statuses)}`).toContain(status);
          }

          const unauthorized = responses.filter((res) => res.status === 401);
          const rateLimited = responses.filter((res) => res.status === 429);

          expect(
            unauthorized.length,
            `Expected 1..5 x 401 in 10-request email burst (got ${unauthorized.length} x 401, ${rateLimited.length} x 429)`
          ).toBeGreaterThanOrEqual(1);
          expect(
            unauthorized.length,
            `Expected 1..5 x 401 in 10-request email burst (got ${unauthorized.length} x 401, ${rateLimited.length} x 429)`
          ).toBeLessThanOrEqual(5);
          expect(rateLimited.length).toBe(10 - unauthorized.length);
          expect(rateLimited.length).toBeGreaterThanOrEqual(5);

          for (const res of rateLimited) {
            expectRateLimited(res);
          }
          expect(await prisma.session.count()).toBe(0);
        });
      },
      30_000
    );

    it(
      'HARD-005: 25 concurrent wrong-password logins from one IP across 7 distinct emails (<=4 each) yield at most 20 x 401 and the rest 429 RATE_LIMITED (zero 500s)',
      async () => {
        await withListeningServer(async (server) => {
          const emails = Array.from({ length: 25 }, (_, idx) => `burst-${idx % 7}@example.com`);
          const responses = await Promise.all(
            emails.map((email) =>
              request(server)
                .post('/api/auth/login')
                .send({ email, password: 'wrong-password' })
            )
          );

          const statuses = responses.map((res) => res.status);
          for (const status of statuses) {
            expect([401, 429], `Unexpected status ${status} in statuses=${JSON.stringify(statuses)}`).toContain(status);
          }

          const unauthorized = responses.filter((res) => res.status === 401);
          const rateLimited = responses.filter((res) => res.status === 429);

          expect(
            unauthorized.length,
            `Expected 1..20 x 401 in 25-request IP burst (got ${unauthorized.length} x 401, ${rateLimited.length} x 429)`
          ).toBeGreaterThanOrEqual(1);
          expect(
            unauthorized.length,
            `Expected 1..20 x 401 in 25-request IP burst (got ${unauthorized.length} x 401, ${rateLimited.length} x 429)`
          ).toBeLessThanOrEqual(20);
          expect(rateLimited.length).toBe(25 - unauthorized.length);
          expect(rateLimited.length).toBeGreaterThanOrEqual(5);

          for (const res of rateLimited) {
            expectRateLimited(res);
          }
          expect(await prisma.session.count()).toBe(0);
        });
      },
      30_000
    );
  });
});
