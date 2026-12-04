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

type DbClient = Prisma.TransactionClient | typeof prisma;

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
 * Checks whether either the per-email key (limit 5) or per-IP key (limit 20) is currently throttled
 * inside the active 15-minute fixed window. Must run before password verification.
 */
export async function checkLoginThrottle(
  emailKey: string,
  ipKey: string,
  now: Date = new Date()
): Promise<ThrottleCheckResult> {
  const rows = await prisma.loginThrottle.findMany({
    where: { key: { in: [emailKey, ipKey] } },
  });

  const nowMs = now.getTime();
  let maxRetryAfterSeconds = 0;

  for (const row of rows) {
    const windowEndMs = row.windowStart.getTime() + LOGIN_THROTTLE_WINDOW_MS;
    const isActive = nowMs < windowEndMs;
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
  return { throttled: false };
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
        WHEN "LoginThrottle"."windowStart" <= ${windowCutoff} THEN ${now}
        ELSE "LoginThrottle"."windowStart"
      END,
      "failures" = CASE
        WHEN "LoginThrottle"."windowStart" <= ${windowCutoff} THEN 1
        ELSE "LoginThrottle"."failures" + 1
      END
  `;
}

/**
 * Records a failed login attempt for both the email and IP keys in a single DB transaction.
 * Keys are always updated in deterministic order (emailKey then ipKey) to avoid deadlocks.
 */
export async function recordLoginFailure(
  emailKey: string,
  ipKey: string,
  now: Date = new Date()
): Promise<void> {
  const windowCutoff = new Date(now.getTime() - LOGIN_THROTTLE_WINDOW_MS);
  await prisma.$transaction(async (tx) => {
    await incrementThrottleKey(tx, emailKey, now, windowCutoff);
    await incrementThrottleKey(tx, ipKey, now, windowCutoff);
  });
}

/**
 * Deletes ONLY the per-email throttle counter upon a successful login (api-spec §4.1, SDS D-2).
 * Never deletes the per-IP counter.
 */
export async function clearEmailThrottle(emailKey: string, db: DbClient = prisma): Promise<void> {
  await db.loginThrottle.deleteMany({ where: { key: emailKey } });
}
