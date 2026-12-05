/**
 * F-13 Product hardening: Automated WCAG 2.1 AA accessibility scan (HARD-007).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-007, AC-76, NFR-11).
 * Contract: docs/srs.md §6 NFR-11, §10.5 AC-72, §10.6 AC-76;
 *           docs/features/sprint-3-f13-product-hardening.md v1.1 D-5.
 *
 * Covers every NFR-11 core screen plus every F-12 booking/management screen and operator home:
 *   1. /login                          (Login)
 *   2. /customer                       (Customer queue list & active tickets)
 *   3. /customer/entries/:id           (Customer entry detail)
 *   4. /customer/queues/:id/book       (F-12 Book an appointment)
 *   5. /customer/appointments          (Customer appointments)
 *   6. /operator                       (Operator assigned queues home)
 *   7. /operator/queues/:id            (Operator queue workspace)
 *   8. /operator/queues/:id/analytics  (Operator analytics)
 *   9. /operator/queues/:id/slots      (F-12 Operator slots)
 *
 * Each screen is scanned at both 360x800 and 1280x800 viewports with zero serious/critical violations.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ApiUser, loginViaUi } from '../helpers/app';
import {
  CUSTOMER1,
  CUSTOMER2,
  OPEN_QUEUE_ID,
  OPERATOR1,
  disconnectDb,
  resetDatabase,
  testDb,
} from '../helpers/db';

// Never weaken app CSP headers to run axe; enable bypassCSP ONLY inside this a11y spec's browser context.
test.use({ bypassCSP: true });

const WCAG_21_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);
const VIEWPORTS = [
  { label: '360x800', width: 360, height: 800 },
  { label: '1280x800', width: 1280, height: 800 },
] as const;

const BKK_OFFSET_MS = 7 * 60 * 60 * 1000;
const bangkokDate = (offsetDays: number): string =>
  new Date(Date.now() + BKK_OFFSET_MS + offsetDays * 86_400_000).toISOString().slice(0, 10);
const bangkokAt = (date: string, time: string): Date => new Date(`${date}T${time}:00.000+07:00`);

interface FormattedViolation {
  screen: string;
  viewport: string;
  id: string;
  impact: string;
  help: string;
  targets: string[];
}

async function scanCurrentScreen(
  page: Page,
  screenName: string,
  viewportLabel: string
): Promise<FormattedViolation[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_21_AA_TAGS).analyze();
  return results.violations
    .filter((v) => Boolean(v.impact && BLOCKING_IMPACTS.has(v.impact)))
    .map((v) => ({
      screen: screenName,
      viewport: viewportLabel,
      id: v.id,
      impact: v.impact ?? 'unknown',
      help: v.help,
      targets: v.nodes.map((node) => node.target.join(' ')),
    }));
}

async function scanAtBothViewports(
  page: Page,
  screenName: string,
  afterViewportChange?: (viewportLabel: string) => Promise<void>
): Promise<void> {
  const allBlocking: FormattedViolation[] = [];
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    if (afterViewportChange) {
      await afterViewportChange(vp.label);
    }
    const violations = await scanCurrentScreen(page, screenName, vp.label);
    allBlocking.push(...violations);
  }

  expect(
    allBlocking,
    `Axe WCAG 2.1 AA serious/critical violations on ${screenName}:\n${JSON.stringify(allBlocking, null, 2)}`
  ).toEqual([]);
}

let seededCustomerEntryId = '';
let tomorrowDate = '';

test.describe('F-13 HARD-007: WCAG 2.1 AA axe accessibility scan at 360x800 and 1280x800 (AC-76, NFR-11)', () => {
  test.beforeAll(async () => {
    await resetDatabase();
    tomorrowDate = bangkokDate(1);

    const db = testDb();
    const customer1 = await ApiUser.login(CUSTOMER1.email);
    const customer2 = await ApiUser.login(CUSTOMER2.email);
    const operator1 = await ApiUser.login(OPERATOR1.email);

    try {
      // Create a completed entry today so Operator Analytics renders real metrics + daily rows.
      const completedEntry = await customer1.join(OPEN_QUEUE_ID);
      const calledCompleted = await operator1.callNext(OPEN_QUEUE_ID);
      expect(calledCompleted?.id).toBe(completedEntry.id);
      expect(await operator1.post(`/api/operator/queue-entries/${completedEntry.id}/start`)).toBe(200);
      expect(await operator1.post(`/api/operator/queue-entries/${completedEntry.id}/complete`)).toBe(200);

      // Create an active CALLED entry (customer2) and an active WAITING entry (customer1) so both
      // customer detail and operator workspace render active & waiting cards.
      const c2Entry = await customer2.join(OPEN_QUEUE_ID);
      const calledC2 = await operator1.callNext(OPEN_QUEUE_ID);
      expect(calledC2?.id).toBe(c2Entry.id);

      const c1WaitingEntry = await customer1.join(OPEN_QUEUE_ID);
      seededCustomerEntryId = c1WaitingEntry.id;

      // Seed future bookable slots for tomorrow + a near-term check-in-eligible appointment for F-12 pages.
      const tomorrowSlot = await db.appointmentSlot.create({
        data: {
          serviceQueueId: OPEN_QUEUE_ID,
          startsAt: bangkokAt(tomorrowDate, '10:00'),
          endsAt: bangkokAt(tomorrowDate, '10:30'),
          capacity: 4,
          createdById: OPERATOR1.id,
        },
      });
      await db.appointment.create({
        data: {
          slotId: tomorrowSlot.id,
          customerId: CUSTOMER2.id,
        },
      });

      const nearStart = new Date(Date.now() + 5 * 60_000);
      nearStart.setUTCSeconds(0, 0);
      const nearSlot = await db.appointmentSlot.create({
        data: {
          serviceQueueId: OPEN_QUEUE_ID,
          startsAt: nearStart,
          endsAt: new Date(nearStart.getTime() + 30 * 60_000),
          capacity: 2,
          createdById: OPERATOR1.id,
        },
      });
      await db.appointment.create({
        data: {
          slotId: nearSlot.id,
          customerId: CUSTOMER1.id,
        },
      });
    } finally {
      await customer1.dispose();
      await customer2.dispose();
      await operator1.dispose();
    }
  });

  test.afterAll(async () => {
    await disconnectDb();
  });

  test('Login page (/login) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await scanAtBothViewports(page, '/login');
  });

  test('Customer queue list (/customer) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, CUSTOMER1.email);
    await expect(page.getByRole('heading', { name: 'Your queues' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Book a time: General Inquiry Desk' })).toBeVisible();
    await scanAtBothViewports(page, '/customer');
  });

  test('Customer entry detail (/customer/entries/:id) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, CUSTOMER1.email);
    await page.goto(`/customer/entries/${seededCustomerEntryId}`);
    await expect(page.getByRole('heading', { name: 'Queue entry' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Leave queue' })).toBeVisible();
    await scanAtBothViewports(page, '/customer/entries/:id');
  });

  test('Customer book an appointment (/customer/queues/:id/book) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, CUSTOMER1.email);
    await page.goto(`/customer/queues/${OPEN_QUEUE_ID}/book`);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Book a time — General Inquiry Desk' })
    ).toBeVisible();
    await page.getByLabel('Date').fill(tomorrowDate);
    await expect(page.getByRole('button', { name: 'Book 10:00 – 10:30' })).toBeVisible();
    await scanAtBothViewports(page, '/customer/queues/:id/book');
  });

  test('Customer appointments (/customer/appointments) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, CUSTOMER1.email);
    await page.goto('/customer/appointments');
    await expect(page.getByRole('heading', { level: 1, name: 'My appointments' })).toBeVisible();
    await expect(page.getByRole('article').first()).toBeVisible();
    await scanAtBothViewports(page, '/customer/appointments');
  });

  test('Operator home (/operator) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, OPERATOR1.email);
    await expect(page.getByRole('heading', { name: 'Assigned queues' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Manage queue: General Inquiry Desk' })).toBeVisible();
    await scanAtBothViewports(page, '/operator');
  });

  test('Operator queue workspace (/operator/queues/:id) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, OPERATOR1.email);
    await page.goto(`/operator/queues/${OPEN_QUEUE_ID}`);
    await expect(page.getByRole('heading', { level: 1, name: 'General Inquiry Desk' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Call next customer to Counter 1' })).toBeVisible();
    await scanAtBothViewports(page, '/operator/queues/:id');
  });

  test('Operator analytics (/operator/queues/:id/analytics) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, OPERATOR1.email);
    await page.goto(`/operator/queues/${OPEN_QUEUE_ID}/analytics`);
    await expect(
      page.getByRole('heading', { level: 1, name: 'General Inquiry Desk — Analytics' })
    ).toBeVisible();
    await expect(page.getByTestId('summary-joined')).toBeVisible();
    await scanAtBothViewports(page, '/operator/queues/:id/analytics', async (vpLabel) => {
      if (vpLabel === '1280x800') {
        await expect(page.getByRole('table', { name: /Daily breakdown/ })).toBeVisible();
      } else {
        await expect(page.getByRole('list', { name: 'Daily breakdown' })).toBeVisible();
      }
    });
  });

  test('Operator slots (/operator/queues/:id/slots) has zero serious/critical axe violations at 360x800 and 1280x800', async ({
    page,
  }) => {
    await loginViaUi(page, OPERATOR1.email);
    await page.goto(`/operator/queues/${OPEN_QUEUE_ID}/slots`);
    await expect(page.getByRole('form', { name: 'Create a slot' })).toBeVisible();
    await page.getByLabel('Show slots for').fill(tomorrowDate);
    await expect(page.getByRole('listitem', { name: '10:00 – 10:30' })).toBeVisible();
    await scanAtBothViewports(page, '/operator/queues/:id/slots');
  });
});
