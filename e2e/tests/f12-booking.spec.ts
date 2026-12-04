/**
 * F-12 E2E: APPT-019 (docs/sprints/sprint-3/tests.md §3, AC-72; issue #79 checklist).
 * The operator creates a slot in the UI; the customer books it in the UI and sees it in
 * My appointments. Booking closes 60 minutes before a slot and check-in opens only 15 minutes
 * before, so the check-in part uses a second appointment inserted directly for a slot that starts
 * in 5 minutes (feature SDS D-2: tests create slots relative to now). After the check-in the
 * operator's Call Next takes the PRIORITY entry ahead of an older walk-in, and a booking that the
 * operator closes while the customer is confirming is rejected with the closed-slot message.
 * Checked at 1280 px and 360 px. Screenshots go to docs/sprints/sprint-3/evidence/ (chromium only).
 */
import fs from 'fs';
import path from 'path';
import { test, expect, type Page } from '@playwright/test';
import { ApiUser, expectNoHorizontalOverflow, loginViaUi } from '../helpers/app';
import { ROOT_DIR } from '../helpers/env';
import { CUSTOMER1, CUSTOMER2, OPEN_QUEUE_ID, OPERATOR1, disconnectDb, resetDatabase, testDb } from '../helpers/db';

const EVIDENCE_DIR = path.join(ROOT_DIR, 'docs', 'sprints', 'sprint-3', 'evidence');
const BKK = 7 * 60 * 60 * 1000;
const bangkokDate = (offsetDays: number) => new Date(Date.now() + BKK + offsetDays * 86_400_000).toISOString().slice(0, 10);
/** `YYYY-MM-DD` + `HH:MM` in Asia/Bangkok as a Date. */
const bangkokAt = (date: string, time: string) => new Date(`${date}T${time}:00.000+07:00`);

async function f12Shot(page: Page, name: string): Promise<void> {
  if (test.info().project.name !== 'chromium') return;
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  await page.screenshot({ path: path.join(EVIDENCE_DIR, `${name}.png`), fullPage: true });
}

test.beforeEach(async () => {
  await resetDatabase();
});

test.afterAll(async () => {
  await disconnectDb();
});

test.describe('F-12 appointment booking', () => {
  test('APPT-019: operator creates a slot, customer books and checks in, operator calls the PRIORITY entry first, a closed slot is rejected; 1280 and 360 px', async ({
    browser,
  }) => {
    const tomorrow = bangkokDate(1);
    const db = testDb();
    const opContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const custContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const walkIn = await ApiUser.login(CUSTOMER2.email);
    try {
      const op = await opContext.newPage();
      const page = await custContext.newPage();

      // --- Operator creates a slot for tomorrow 10:00-10:30 (Bangkok), capacity 4.
      await loginViaUi(op, OPERATOR1.email);
      await op.goto(`/operator/queues/${OPEN_QUEUE_ID}`);
      await op.getByRole('link', { name: 'Manage appointment slots for General Inquiry Desk' }).click();
      await expect(op).toHaveURL(new RegExp(`/operator/queues/${OPEN_QUEUE_ID}/slots$`));
      const form = op.getByRole('form', { name: 'Create a slot' });
      await form.getByLabel('Date').fill(tomorrow);
      await form.getByLabel('Start time').fill('10:00');
      await form.getByLabel('Duration (minutes)').fill('30');
      await form.getByLabel('Capacity').fill('4');
      await form.getByRole('button', { name: 'Create slot' }).click();
      await expect(op.getByText(`Slot created for 10:00 on ${tomorrow}.`)).toBeVisible();
      await expect(op.getByRole('listitem', { name: '10:00 – 10:30' })).toContainText('0 of 4 booked');
      await expectNoHorizontalOverflow(op, 'operator slots 1280');
      await f12Shot(op, 'f12-01-operator-slots-1280');

      // --- Customer books it.
      await loginViaUi(page, CUSTOMER1.email);
      await page.getByRole('link', { name: 'Book a time: General Inquiry Desk' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Book a time — General Inquiry Desk' })).toBeVisible();
      await page.getByLabel('Date').fill(tomorrow);
      await page.getByRole('button', { name: 'Book 10:00 – 10:30' }).click();
      await expect(page.getByText('Book 10:00 – 10:30 at General Inquiry Desk?')).toBeVisible();
      await page.getByRole('button', { name: 'Confirm booking' }).click();
      await expect(page.getByText('Booked 10:00 – 10:30 at General Inquiry Desk.')).toBeVisible();
      await expect(page.getByText('Check in between 09:45 and 10:15.')).toBeVisible();
      await expectNoHorizontalOverflow(page, 'book 1280');
      await f12Shot(page, 'f12-02-customer-booked-1280');

      // Persisted: the operator's list now shows the booking.
      await op.reload();
      await op.getByLabel('Show slots for').fill(tomorrow);
      await expect(op.getByRole('listitem', { name: '10:00 – 10:30' })).toContainText('1 of 4 booked');

      // --- An older NORMAL walk-in joins first, so the PRIORITY rule is visible at Call Next.
      const older = await walkIn.join(OPEN_QUEUE_ID);

      // --- Check-in: a second appointment for a slot starting in 5 minutes (inserted directly).
      const startsAt = new Date(Date.now() + 5 * 60_000);
      startsAt.setUTCSeconds(0, 0);
      const nearSlot = await db.appointmentSlot.create({
        data: {
          serviceQueueId: OPEN_QUEUE_ID,
          startsAt,
          endsAt: new Date(startsAt.getTime() + 30 * 60_000),
          capacity: 2,
          createdById: OPERATOR1.id,
        },
      });
      await db.appointment.create({ data: { slotId: nearSlot.id, customerId: CUSTOMER1.id } });

      await page.getByRole('link', { name: 'View my appointments' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'My appointments' })).toBeVisible();
      await expect(page.getByRole('article')).toHaveCount(2);
      const checkIn = page.getByRole('button', { name: /^Check in for / });
      await expect(checkIn).toHaveCount(1);
      await checkIn.click();
      const checkedIn = page.getByText(/^You're checked in\. Your queue number is (\d+)\.$/);
      await expect(checkedIn).toBeVisible();
      const checkedInNumber = Number((await checkedIn.textContent())!.match(/(\d+)\.$/)![1]);
      expect(checkedInNumber).toBe(older.queueNumber + 1);
      await expect(page.getByText('Checked in', { exact: true })).toBeVisible();
      await expectNoHorizontalOverflow(page, 'my appointments 1280');
      await f12Shot(page, 'f12-03-customer-checked-in-1280');

      // The created queue entry is a normal WAITING ticket.
      await page.getByRole('link', { name: 'View queue ticket' }).first().click();
      await expect(page).toHaveURL(/\/customer\/entries\/[0-9a-f-]{36}$/);
      await expect(page.getByText('Waiting').first()).toBeVisible();

      // --- Operator: Call Next takes the checked-in PRIORITY entry before the older NORMAL walk-in (AC-69, F-10).
      await op.goto(`/operator/queues/${OPEN_QUEUE_ID}`);
      await expect(op.getByTestId(`waiting-entry-${checkedInNumber}`).getByTestId('priority-badge')).toHaveText('Priority');
      await op.getByRole('button', { name: 'Call next customer to Counter 1' }).click();
      await expect(op.getByTestId(`active-entry-${checkedInNumber}`)).toBeVisible();
      await expect(op.getByTestId(`waiting-entry-${older.queueNumber}`)).toBeVisible();
      await f12Shot(op, 'f12-05-operator-calls-priority-1280');

      // --- Rejection: the operator closes a slot while the customer is confirming it (AC-64, AC-66).
      const laterSlot = await db.appointmentSlot.create({
        data: {
          serviceQueueId: OPEN_QUEUE_ID,
          startsAt: bangkokAt(tomorrow, '11:00'),
          endsAt: bangkokAt(tomorrow, '11:30'),
          capacity: 2,
          createdById: OPERATOR1.id,
        },
      });
      await page.goto(`/customer/queues/${OPEN_QUEUE_ID}/book`);
      await page.getByLabel('Date').fill(tomorrow);
      await page.getByRole('button', { name: 'Book 11:00 – 11:30' }).click();
      await expect(page.getByText('Book 11:00 – 11:30 at General Inquiry Desk?')).toBeVisible();

      await op.goto(`/operator/queues/${OPEN_QUEUE_ID}/slots`);
      await op.getByLabel('Show slots for').fill(tomorrow);
      await op.getByRole('button', { name: 'Close slot 11:00 – 11:30' }).click();
      await expect(op.getByText('Slot 11:00 – 11:30 is closed to new bookings.')).toBeVisible();

      await page.getByRole('button', { name: 'Confirm booking' }).click();
      await expect(page.getByRole('alert')).toContainText('That time is no longer taking bookings.');
      await expect(page.getByRole('button', { name: 'Book 11:00 – 11:30' })).toHaveCount(0);
      expect(await db.appointment.count({ where: { slotId: laterSlot.id } })).toBe(0);
      await f12Shot(page, 'f12-06-customer-slot-closed-1280');

      // --- 360 px: no horizontal overflow on the customer booking pages and the operator slots page.
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto('/customer/appointments');
      await expect(page.getByRole('article').first()).toBeVisible();
      await expectNoHorizontalOverflow(page, 'my appointments 360');
      await f12Shot(page, 'f12-04-customer-appointments-360');
      await page.goto(`/customer/queues/${OPEN_QUEUE_ID}/book`);
      await expect(page.getByLabel('Date')).toBeVisible();
      await expectNoHorizontalOverflow(page, 'book 360');
      await op.setViewportSize({ width: 360, height: 800 });
      await expect(op.getByRole('form', { name: 'Create a slot' })).toBeVisible();
      await expectNoHorizontalOverflow(op, 'operator slots 360');
    } finally {
      await walkIn.dispose();
      await opContext.close();
      await custContext.close();
    }
  });
});
