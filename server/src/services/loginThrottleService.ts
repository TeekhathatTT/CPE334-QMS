import type { Prisma } from '@prisma/client';
import { prisma } from '../db';

/** Fixed 15-minute throttling window (FR-31, NFR-10, feature SDS D-2). */
export const LOGIN_THROTTLE_WINDOW_MS = 15 * 60 * 1000;
export const EMAIL_FAILURE_LIMIT = 5;
export const IP_FAILURE_LIMIT = 20;
export const RATE_LIMITED_MESSAGE = 'Too many sign-in attempts. Try again later.';

export type ThrottleCheckResult =
  | { throttled: false }
  | { throttled: true; retryAfterSeconds: number };

interface LoginThrottleRow {
  key: string;
  windowStart: Date;
  failures: number;
}

/** Normalizes Express req.ip (strips IPv4-mapped ::ffff: prefix so IPv4 addresses match consistently). */
export function normalizeClientIp(rawIp: string | undefined): string {
  const trimmed = (rawIp ?? '').trim();
  if (!trimmed) return 'unknown';
  return trimmed.replace(/^::ffff:/i, '');
}

export function emailThrottleKey(normalizedEmail: string): string {
  return `email:${normalizedEmail}`;
}

export function ipThrottleKey(rawIp: string | undefined): string {
  return `ip:${normalizeClientIp(rawIp).slice(0, 300)}`;
}

/**
 * Acquires transaction-scoped PostgreSQL advisory locks in a fixed deterministic order
 * (`emailKey` first, then `ipKey`; `'email:' < 'ip:'`) so concurrent login transactions
 * serialize cleanly even before a `LoginThrottle` row exists and cannot deadlock.
 */
export async function lockThrottleKeys(
  tx: Prisma.TransactionClient,
  emailKey: string,
  ipKey: string
): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${emailKey}, 0::bigint))`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${ipKey}, 0::bigint))`;
}

async function incrementThrottleKey(
  tx: Prisma.TransactionClient,
  key: string,
  now: Date,
  windowCutoff: Date
): Promise<void> {
  await tx.$executeRaw`
    INSERT INTO "LoginThrottle" ("key", "windowStart", "failures")
    VALUES (${key}, ${now}, 1)
    ON CONFLICT ("key") DO UPDATE SET
      "windowStart" = CASE
        WHEN "LoginThrottle"."windowStart" <= ${windowCutoff} OR "LoginThrottle"."failures" <= 0 THEN ${now}
        ELSE "LoginThrottle"."windowStart"
      END,
      "failures" = CASE
        WHEN "LoginThrottle"."windowStart" <= ${windowCutoff} OR "LoginThrottle"."failures" <= 0 THEN 1
        ELSE "LoginThrottle"."failures" + 1
      END
  `;
}

/**
 * Atomically checks and reserves one login attempt slot for both `emailKey` (limit 5) and
 * `ipKey` (limit 20) inside a short PostgreSQL transaction before password verification.
 *
 * - If either key is already at its active 15-minute window limit, returns `{ throttled: true, retryAfterSeconds }`
 *   without incrementing either counter.
 * - Otherwise increments both counters atomically and releases locks on commit so slow `bcrypt`
 *   verification runs outside any DB transaction.
 */
export async function reserveLoginAttempt(
  emailKey: string,
  ipKey: string
): Promise<ThrottleCheckResult> {
  return prisma.$transaction(async (tx) => {
    await lockThrottleKeys(tx, emailKey, ipKey);

    // Capture current timestamp AFTER acquiring locks so wait time does not skew windows or Retry-After.
    const now = new Date();
    const nowMs = now.getTime();

    const rows = await tx.$queryRaw<LoginThrottleRow[]>`
      SELECT "key", "windowStart", "failures"
      FROM "LoginThrottle"
      WHERE "key" IN (${emailKey}, ${ipKey})
      ORDER BY "key" ASC
      FOR UPDATE
    `;

    let maxRetryAfterSeconds = 0;
    for (const row of rows) {
      const windowEndMs = row.windowStart.getTime() + LOGIN_THROTTLE_WINDOW_MS;
      const isActive = row.failures > 0 && nowMs < windowEndMs;
      if (!isActive) continue;

      const limit = row.key === emailKey ? EMAIL_FAILURE_LIMIT : IP_FAILURE_LIMIT;
      if (row.failures >= limit) {
        const remainingSeconds = Math.max(1, Math.ceil((windowEndMs - nowMs) / 1000));
        if (remainingSeconds > maxRetryAfterSeconds) {
          maxRetryAfterSeconds = remainingSeconds;
        }
      }
    }

    if (maxRetryAfterSeconds > 0) {
      return { throttled: true, retryAfterSeconds: maxRetryAfterSeconds };
    }

    const windowCutoff = new Date(nowMs - LOGIN_THROTTLE_WINDOW_MS);
    await incrementThrottleKey(tx, emailKey, now, windowCutoff);
    await incrementThrottleKey(tx, ipKey, now, windowCutoff);
    return { throttled: false };
  });
}

/**
 * Deletes ONLY the per-email throttle counter upon a successful login (api-spec §4.1, SDS D-2).
 * Callers must hold `lockThrottleKeys(tx, emailKey, ipKey)` inside the same transaction.
 */
export async function clearEmailThrottle(
  emailKey: string,
  tx: Prisma.TransactionClient
): Promise<void> {
  await tx.loginThrottle.deleteMany({ where: { key: emailKey } });
}

/**
 * Releases the IP attempt slot reserved before `verifyPassword` when a login succeeds,
 * preserving all prior real IP failures and deleting the row if the count reaches 0.
 * Callers must hold `lockThrottleKeys(tx, emailKey, ipKey)` inside the same transaction.
 */
export async function releaseIpAttempt(
  ipKey: string,
  tx: Prisma.TransactionClient
): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ failures: number }>>`
    SELECT "failures"
    FROM "LoginThrottle"
    WHERE "key" = ${ipKey}
    FOR UPDATE
  `;
  if (rows.length === 0) return;

  if (rows[0].failures <= 1) {
    await tx.loginThrottle.deleteMany({ where: { key: ipKey } });
  } else {
    await tx.$executeRaw`
      UPDATE "LoginThrottle"
      SET "failures" = "failures" - 1
      WHERE "key" = ${ipKey}
    `;
  }
}
