/**
 * F-13 Product hardening: Zero CSP violations across customer & operator journeys (HARD-002).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-002, AC-73, NFR-09).
 * Contract: docs/sprints/sprint-3/api-spec.md §4.2, docs/features/sprint-3-f13-product-hardening.md v1.1 D-1.
 */
import { test, expect, type Page } from '@playwright/test';
import { CUSTOMER1, OPEN_QUEUE_ID, OPERATOR1, SEED_PASSWORD, disconnectDb, resetDatabase } from '../helpers/db';

const EXPECTED_CSP =
  "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

interface RecordedCspViolation {
  violatedDirective: string;
  effectiveDirective: string;
  blockedURI: string;
  sourceFile: string;
  lineNumber: number;
}

interface CspMonitor {
  consoleViolations: string[];
  readEventViolations: () => Promise<RecordedCspViolation[]>;
}

async function attachCspMonitor(page: Page): Promise<CspMonitor> {
  const consoleViolations: string[] = [];

  await page.addInitScript(() => {
    const target = window as unknown as { __qmsCspViolations?: RecordedCspViolation[] };
    target.__qmsCspViolations = [];
    window.addEventListener('securitypolicyviolation', (event) => {
      target.__qmsCspViolations?.push({
        violatedDirective: event.violatedDirective,
        effectiveDirective: event.effectiveDirective,
        blockedURI: event.blockedURI,
        sourceFile: event.sourceFile,
        lineNumber: event.lineNumber,
      });
    });
  });

  page.on('console', (msg) => {
    const text = msg.text();
    if (/content security policy|content-security-policy|securitypolicyviolation|\bcsp\b/i.test(text)) {
      consoleViolations.push(`[${msg.type()}] ${text}`);
    }
  });

  return {
    consoleViolations,
    readEventViolations: async () =>
      page.evaluate(() => {
        const target = window as unknown as { __qmsCspViolations?: RecordedCspViolation[] };
        return target.__qmsCspViolations ?? [];
      }),
  };
}

async function signInFromLoginPage(page: Page, email: string): Promise<void> {
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(SEED_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  const home = email.startsWith('operator') ? '/operator' : '/customer';
  await expect(page).toHaveURL(new RegExp(`${home}$`));
}

test.beforeEach(async () => {
  await resetDatabase();
});

test.afterAll(async () => {
  await disconnectDb();
});

test.describe('F-13 HARD-002: Zero CSP violations across customer & operator journeys (AC-73, NFR-09)', () => {
  test('customer journey: GET / carries Content-Security-Policy and logs zero CSP violations', async ({ page }) => {
    const monitor = await attachCspMonitor(page);

    const initialResponse = await page.goto('/');
    expect(initialResponse, 'GET / must return a response').not.toBeNull();
    expect(
      initialResponse!.headers()['content-security-policy'],
      'GET / must carry the NFR-09 Content-Security-Policy header'
    ).toBe(EXPECTED_CSP);

    // Login -> browse queues -> join queue -> view details -> browse My appointments -> logout
    await signInFromLoginPage(page, CUSTOMER1.email);
    await expect(page.getByRole('heading', { name: 'Your queues' })).toBeVisible();
    await page.getByRole('button', { name: 'Join queue: General Inquiry Desk' }).click();
    await expect(page.getByText('You joined General Inquiry Desk.')).toBeVisible();

    const joinedPanel = page.getByRole('status').filter({ hasText: 'You joined General Inquiry Desk.' });
    await joinedPanel.getByRole('link', { name: 'View details' }).click();
    await expect(page.getByRole('heading', { name: 'Queue entry' })).toBeVisible();

    await page.getByRole('link', { name: 'My appointments' }).click();
    await expect(page).toHaveURL(/\/customer\/appointments$/);

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login$/);

    const eventViolations = await monitor.readEventViolations();
    expect(eventViolations, 'Zero securitypolicyviolation events during customer journey').toEqual([]);
    expect(monitor.consoleViolations, 'Zero CSP console errors during customer journey').toEqual([]);
  });

  test('operator journey: GET / carries Content-Security-Policy and logs zero CSP violations', async ({ page }) => {
    const monitor = await attachCspMonitor(page);

    const initialResponse = await page.goto('/');
    expect(initialResponse, 'GET / must return a response').not.toBeNull();
    expect(
      initialResponse!.headers()['content-security-policy'],
      'GET / must carry the NFR-09 Content-Security-Policy header'
    ).toBe(EXPECTED_CSP);

    // Login -> open queue workspace -> open Analytics -> open Slots -> logout
    await signInFromLoginPage(page, OPERATOR1.email);
    await expect(page.getByRole('heading', { name: 'Assigned queues' })).toBeVisible();
    await page.getByRole('link', { name: 'Manage queue: General Inquiry Desk' }).click();
    await expect(page).toHaveURL(new RegExp(`/operator/queues/${OPEN_QUEUE_ID}$`));
    await expect(page.getByRole('heading', { level: 1, name: 'General Inquiry Desk' })).toBeVisible();

    await page.getByRole('link', { name: 'View analytics for General Inquiry Desk' }).click();
    await expect(page).toHaveURL(new RegExp(`/operator/queues/${OPEN_QUEUE_ID}/analytics$`));
    await expect(page.getByRole('heading', { level: 1, name: 'General Inquiry Desk — Analytics' })).toBeVisible();

    await page.getByRole('link', { name: 'Back to queue' }).click();
    await expect(page).toHaveURL(new RegExp(`/operator/queues/${OPEN_QUEUE_ID}$`));

    await page.getByRole('link', { name: 'Manage appointment slots for General Inquiry Desk' }).click();
    await expect(page).toHaveURL(new RegExp(`/operator/queues/${OPEN_QUEUE_ID}/slots$`));

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login$/);

    const eventViolations = await monitor.readEventViolations();
    expect(eventViolations, 'Zero securitypolicyviolation events during operator journey').toEqual([]);
    expect(monitor.consoleViolations, 'Zero CSP console errors during operator journey').toEqual([]);
  });
});
