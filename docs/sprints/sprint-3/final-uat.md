# Final Independent UAT Re-test Package (`AC-79` / `HARD-010`)

| Field | Value |
|---|---|
| Version | 1.3 |
| Date | 2026-12-09 |
| Author | `@Khwanklao` |
| Reviewer | `@TeekhathatTT` |
| Partner UAT Team | **FeedbackLoop** (`Worapol360`, `aranedlek`) |
| Governing Contract | [SRS](../../srs.md) v6.2 (`FR-23`–`FR-32`, `BR-24`–`BR-33`, `AC-56`–`AC-82`, esp. `AC-79`), [Sprint 3 STS](./tests.md) (`HARD-010`), [Sprint 3 UI Spec](./ui-spec.md) (v1.3), [Sprint 3 API Spec](./api-spec.md), [Change & Defect Register](../../change-register.md) |
| Target Release | Final release candidate `v3.0-rc1`: https://qms-1036193964355.asia-southeast1.run.app (commit `c726514`, Cloud Run revision `qms-00009-tn7`, deployed 2026-12-09). `v3.0` is planned to differ only in documentation. #66 (`DEF-66`) is re-confirmed directly on this production URL (`qms-bugbash` is not reopened). |
| Status | Executed: FeedbackLoop ran all 16 cases on `v3.0-rc1` on 2026-12-09, 16/16 PASS, decision **ACCEPTED** (#84); see §9. Register: zero open Major or Critical (§6) |

---

## 1. Test Environment, Accounts & Setup

### 1.1 Environment Verification (Before Starting)
1. Confirm with the QMS team that Cloud SQL `qms-pg` is running (`ALWAYS` / `RUNNABLE`).
2. Open `https://qms-1036193964355.asia-southeast1.run.app/api/health` in the browser and verify:
   ```json
   { "status": "ok", "database": "ok", "version": "c726514" }
   ```
3. Record the **Commit SHA** (`version` from `/api/health`) and **Cloud Run revision** provided by the QMS team in your sign-off reply (Part D).

### 1.2 Seeded Accounts & Queue IDs
Credentials are sent privately to FeedbackLoop and are **never** stored in this repository or posted in GitHub Issues.

| Label | Role | Assignment / Scope | Credentials |
|---|---|---|---|
| `customer1` | `CUSTOMER` | Primary customer test account | `<CUSTOMER1_EMAIL> / <sent privately>` |
| `customer2` | `CUSTOMER` | Second customer (FIFO & cross-owner privacy) | `<CUSTOMER2_EMAIL> / <sent privately>` |
| `operator1` | `OPERATOR` | Assigned to **General Inquiry Desk** | `<OPERATOR1_EMAIL> / <sent privately>` |
| `operator2` | `OPERATOR` | **Unassigned** (no queues assigned) | `<OPERATOR2_EMAIL> / <sent privately>` |

- **General Inquiry Desk** (`OPEN`; seeded counters `Counter 1` & `Counter 2` `OPEN`): `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`
- **Specialized Consultation** (`CLOSED`): `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb`

### 1.3 Execution Guidelines
- **Two simultaneous sessions:** Use two browser profiles (or one normal + one private/incognito window) whenever a case requires two roles or two customers at the same time.
- **Polling & queue numbers:** Customer pages auto-refresh every 10 seconds (wait up to 15 s or press **Refresh**). Queue numbers never reset (`BR-04`); record the number **N** you receive rather than expecting `1`.
- **Login throttling guard (`F-13` / `FR-31`):** 5 failed sign-in attempts for the same email within 15 minutes (or 20 from the same IP within 15 minutes) return `429 RATE_LIMITED`. Do **not** exceed 4 failed attempts on any seeded account; use the throwaway email in `UAT-08` to verify throttling.
- **DevTools console snippets:** All API one-liners below use an IIFE `(async () => { ... })()` so they can be pasted repeatedly in the same DevTools console without variable redeclaration errors, and POST requests automatically read `qms_csrf` from `document.cookie`.

---

## 2. Part A — Updated Lab 6 Regression Cases (`UAT-01`–`UAT-08`)

These cases carry forward the Sprint 1 Lab 6 suite (`origin/lab6-staging:docs/labs/lab-06/uat-cases.md`), updated for Sprint 2 (`F-07`–`F-10`, Lab 7 `BR-06`) and Sprint 3 (`F-11`–`F-13`) UI and API behavior, and resolving `UATF-02` and `DEF-66` (#66).

### `UAT-01` — Customer joins a queue and follows it to completion (Multi-counter & Sprint 2/3 UI)
- **Covers:** `AC-01`, `AC-06`–`AC-08`, `AC-10`–`AC-12`, `AC-14`, `AC-15`, `AC-24`, `AC-33`, `AC-42`, `AC-43`, `AC-54`, `AC-55`
- **Preconditions:** General Inquiry Desk has no waiting or active entries; `customer1` has no active ticket in General Inquiry Desk.
- **Steps:**
  1. Window A (`customer1`): sign in at `https://qms-1036193964355.asia-southeast1.run.app/login`, open **Available Queues**, click **Join Queue** on **General Inquiry Desk**, then click **View details**. Record queue number **N**.
  2. Window B (`operator1`): sign in, click **Manage queue** on **General Inquiry Desk**. Confirm header links **Analytics** and **Slots**, summary counts (`Waiting · Active · No-show · Completed`), **Counters (2)** (`Counter 1`, `Counter 2`), and **Set Priority** on waiting row **N**.
  3. Window B: click **Call Next** on **Counter 1** (note **Mark no-show** appears on the `CALLED` card). Wait up to 15 s in Window A.
  4. Window B: click **Start Service** on entry **N**. Wait up to 15 s in Window A.
  5. Window B: click **Complete Service** on entry **N**. Wait up to 15 s in Window A.
- **Expected Results:**
  - Customer `WAITING`: shows `"You are next"`, helper text `"Queue position may adjust when priority customers are accommodated."`, and **Leave queue** button.
  - Operator **Call Next** on **Counter 1**: banner reads `"Called queue number N to Counter 1."`; Active Service card shows `Counter 1` badge.
  - Customer updates automatically without reload:
    - `CALLED`: `"Please proceed to Counter 1."` + `Counter 1` badge
    - `SERVING`: `"Your service is in progress at Counter 1."` + `Counter 1` badge
    - `COMPLETED`: `"Service completed."` + `"This entry is complete and no longer updates."`

### `UAT-02` — Duplicate active join in the same queue is refused (`BR-05`)
- **Covers:** `AC-07`, `AC-16`, `BR-05`
- **Steps:**
  1. As `customer1`, click **Join Queue** on **General Inquiry Desk** (record **N**).
  2. Click **Join Queue** on **General Inquiry Desk** a second time.
  3. Check **My Active Tickets**.
  4. Clean up by either: (a) `customer1` opening **View details → Leave queue → Yes, leave queue** (`F-07`), or (b) `operator1` calling **N** on **Counter 1**, starting, and completing it.
- **Expected Results:**
  - Step 2 shows `"You already have an active entry in this queue."` and no new queue number.
  - Step 3 lists only one `Waiting` ticket (**N**) for General Inquiry Desk.

### `UAT-03` — Closed queue cannot be joined (`BR-08`, re-tests `DEF-66` / #66)
- **Covers:** `AC-06`, `AC-07`, `AC-16`, `AC-65`, `AC-79` (**directly verifies `#66` on `v3.0` production**)
- **Steps:**
  1. As `customer1`, inspect **Available Queues** and note the ticket count on **My Active Tickets**.
  2. Open DevTools Console on the signed-in `customer1` tab and run the direct join check:
     ```js
     (async () => { const csrf = decodeURIComponent((document.cookie.match(/(?:^|;\s*)qms_csrf=([^;]+)/) || [,''])[1]); const r = await fetch('/api/queues/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/entries', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrf } }); console.log(r.status, await r.json()); })();
     ```
  3. Reload **My Active Tickets**.
  4. *(F-12 check)* Navigate to `https://qms-1036193964355.asia-southeast1.run.app/customer/queues/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/book`.
- **Expected Results:**
  - Step 1: `"Specialized Consultation"` is not listed on **Available Queues**.
  - Step 2: Console prints `409` with `error.code === "QUEUE_NOT_AVAILABLE"` and a `requestId` (no stack trace or SQL).
  - Step 3: No new ticket was created.
  - Step 4: Booking page shows `"This queue is not available right now."`

### `UAT-04` — Priority-aware FIFO ordering and empty-queue Call Next (`BR-01`, `F-09`, `F-10`)
- **Covers:** `AC-04`, `AC-11`–`AC-13`, `AC-38`, `AC-39`, `AC-47`
- **Preconditions:** General Inquiry Desk has no waiting or active entries; neither `customer1` nor `customer2` has an active ticket there.
- **Steps:**
  1. Window A (`customer1`): join **General Inquiry Desk** (record **N1**).
  2. Window B (`customer2`): join **General Inquiry Desk** (record **N2**).
  3. Window C (`operator1`): open **General Inquiry Desk** and inspect `Waiting Queue — FIFO (2)`.
  4. Window C: click **Call Next** on **Counter 1**, then **Start Service** and **Complete Service** on **N1**.
  5. Window C: click **Call Next** on **Counter 1**, then **Start Service** and **Complete Service** on **N2**.
  6. Window C: note the header counts (`Waiting · Active · No-show · Completed`), then click **Call Next** on **Counter 1** once more while no one is waiting.
- **Expected Results:**
  - **N2 > N1**; `Waiting Queue — FIFO (2)` lists **N1** at `#1` and **N2** at `#2` (both `NORMAL` by default).
  - Step 4 calls **N1** (`"Called queue number N1 to Counter 1."`); Step 5 calls **N2** (`"Called queue number N2 to Counter 1."`).
  - Step 6 displays alert **`"There are no waiting customers in this queue right now."`** (`409 NO_WAITING_ENTRIES`); header counts are unchanged.

### `UAT-05` — Customer cannot access operator screens or another customer's ticket (`BR-07`)
- **Covers:** `AC-03`, `AC-05`, `AC-10`
- **Steps:**
  1. Window A (`customer1`): open **My Active Tickets → View details** on any ticket and copy the URL `https://qms-1036193964355.asia-southeast1.run.app/customer/entries/<id>`.
  2. Window A (`customer1`): visit `https://qms-1036193964355.asia-southeast1.run.app/operator` and `https://qms-1036193964355.asia-southeast1.run.app/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`.
  3. Window B (`customer2`): paste `https://qms-1036193964355.asia-southeast1.run.app/customer/entries/<id>` copied in Step 1.
  4. Window B: **Logout**, sign in as `operator1`, and visit `https://qms-1036193964355.asia-southeast1.run.app/customer`.
- **Expected Results:**
  - Step 2: `customer1` is redirected to `/customer` (no operator buttons or queue data).
  - Step 3: `customer2` sees `"We couldn't find that queue entry."` (zero data leakage).
  - Step 4: `operator1` is redirected to `/operator` (no customer join/tickets).

### `UAT-06` — Unassigned operator cannot view or manage a queue (`AD-08`)
- **Covers:** `AC-04`, `AC-05`
- **Steps:**
  1. Sign in as `operator2` and inspect `/operator`.
  2. Navigate directly to `https://qms-1036193964355.asia-southeast1.run.app/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`.
- **Expected Results:**
  - Step 1 shows `"You have no assigned service queues."` with no **Manage queue** link.
  - Step 2 shows `"You do not have permission to manage this queue."` with no counters, entries, or actions.

### `UAT-07` — Cloud Run persistence, re-login & rejoin (`NFR-05`, resolves `UATF-02`)
- **Covers:** `AC-08`, `AC-12`, `AC-14`, `AC-15`, `NFR-05`, `UATF-02`
- **Preconditions:** `UAT-01` has just completed (`customer1` holds Completed ticket **N** in General Inquiry Desk).
- **Part 1 (Tester — Reload, Logout/Login & Rejoin):**
  1. As `customer1`, reload **My Active Tickets** and confirm ticket **N** (`Completed`) and its timestamps remain.
  2. Click **Logout**, close and reopen the browser window, sign in as `customer1`, and reopen **View details** on ticket **N**.
  3. As `customer1`, join **General Inquiry Desk** again (record **M**). Leave **M** `Waiting` for Part 2.
- **Part 2 (Owner-Coordinated Cloud Run Persistence Check):**
  1. Owner records `/api/health` (`COMMIT_SHA`) and active Cloud Run revision, and (if agreed for this session) triggers a Cloud Run revision restart/rollout while `qms-pg` stays running.
  2. Tester (`customer1` and `operator1`) reloads both pages after `/api/health` returns `200 OK`.
  3. `operator1` calls **M** on **Counter 1**, starts, and completes it; `customer1` joins again (record **P**). Clean up **P** via **Counter 1** or **Leave queue**.
- **Expected Results:**
  - Ticket **N** and its timestamps survive reload and logout/login; rejoin allocates **M > N**.
  - After Cloud Run check/restart, **M** stays `Waiting` and **N** stays `Completed` in PostgreSQL; completing **M** (`"Called queue number M to Counter 1."`) and rejoining allocates **P > M** (numbers never reset).

### `UAT-08` — Auth parity, logout, `F-13` login throttling & HTTP security headers (`FR-01`, `FR-31`, `NFR-09`, `NFR-10`)
- **Covers:** `AC-01`–`AC-03`, `AC-73`, `AC-75`
- **Steps:**
  1. Signed out, visit `https://qms-1036193964355.asia-southeast1.run.app/customer` → verify redirect to `/login`. Submit with both fields empty.
  2. Attempt **1** wrong password (`wrong-password-uat`) for `customer1`, then **1** wrong password for `nobody-uat@example.invalid`.
  3. Sign in as `customer1` with the valid password, click **Logout**, then revisit `https://qms-1036193964355.asia-southeast1.run.app/customer`.
  4. **F-13 Login throttling (use throwaway email only — do not lock out seeded accounts):** Submit 6 consecutive wrong-password logins for `throttle-uat@example.invalid`.
  5. **F-13 Security headers:** Open DevTools Network tab on `GET https://qms-1036193964355.asia-southeast1.run.app/api/health` and inspect response headers.
- **Expected Results:**
  - Step 1: `"Email is required."` and `"Password is required."`
  - Step 2: Both attempts show identical `"Invalid email or password."` (no account enumeration).
  - Step 3: Sign-in succeeds; **Logout** ends session and `/customer` redirects back to `/login`.
  - Step 4: Attempts 1–5 return `401` (`"Invalid email or password."`); attempt 6 returns `429` (`Retry-After` header present) and displays `"Too many sign-in attempts. Try again in N minutes."`
  - Step 5: Response includes `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, and **no** `X-Powered-By`.

---

## 3. Part B — New Sprint 3 Cases: F-11 (Operational Analytics)

### `UAT-F11-01` — Normal journey (Default 7-day report, single-day, empty range & responsive layout)
- **Dimension:** Normal journey (`AC-56`, `AC-57`, `AC-58`, `AC-62`)
- **Preconditions:** At least 1 entry joined and completed today in **General Inquiry Desk** (e.g., from `UAT-01`).
- **Steps:**
  1. As `operator1`, open **General Inquiry Desk** → click **Analytics** (`/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics`).
  2. Verify the default **From** and **To** dates (7 days ending today in `Asia/Bangkok`), Summary figures, and Daily breakdown.
  3. Set both **From** and **To** to today (`from = to`) and click **Show report**.
  4. Set **From** = `2025-01-01` and **To** = `2025-01-03` (empty range) and click **Show report**.
  5. Check layout at `1280 px` desktop width and `360 px` mobile width (DevTools device toolbar).
- **Expected Results:**
  - Heading reads `General Inquiry Desk — Analytics`; footnote reads `"Counts include customers who joined in the selected dates. Times use Asia/Bangkok."`
  - Summary shows `Joined`, `Completed`, `Cancelled`, `No-show`, plus Waiting time and Service time (`Average`, `Median`, `90th pct`) formatted as `Xm YYs` or `—`.
  - Single-day range shows exactly **1** daily row with `Joined ≥ 1` and `Completed ≥ 1`.
  - Empty range shows `0` counts, `—` durations, 3 zero daily rows, and `"No customers joined this queue in the selected dates."`
  - At `1280 px`, the daily `<table>` with caption renders; at `360 px`, daily cards render with zero horizontal page overflow.

### `UAT-F11-02` — Rule rejection (Invalid date ranges & unknown query parameters)
- **Dimension:** Rule rejection (`AC-59`, `AC-62`)
- **Steps:**
  1. As `operator1` on `/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics`:
     - Set **From** after **To** (e.g., `2026-12-10` to `2026-12-05`) and click **Show report**.
     - Set a 32-day span (`2026-11-01` to `2026-12-02`) and click **Show report**.
     - Clear **From** and click **Show report**.
  2. In DevTools Console on the signed-in `operator1` tab, run both API validation checks:
     ```js
     (async () => { for (const qs of ['from=2026-11-01&to=2026-12-02', 'from=2026-12-01&to=2026-12-01&extra=1']) { const r = await fetch(`/api/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics?${qs}`, { credentials: 'same-origin' }); console.log(qs, r.status, await r.json()); } })();
     ```
- **Expected Results:**
  - UI validation alerts:
    - Reversed: `"Start date must be on or before the end date."`
    - > 31 days: `"Choose a range of 31 days or fewer."`
    - Missing: `"Choose both a start date and an end date."`
  - Console logs `400` with `error.code === "INVALID_ARGUMENT"` for both API calls.

### `UAT-F11-03` — Forbidden role & unassigned operator access
- **Dimension:** Forbidden role / ownership (`AC-60`)
- **Steps:**
  1. As `customer1`, navigate to `https://qms-1036193964355.asia-southeast1.run.app/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics`, then run in DevTools Console:
     ```js
     (async () => { const r = await fetch('/api/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics?from=2026-12-01&to=2026-12-07', { credentials: 'same-origin' }); console.log(r.status, await r.json()); })();
     ```
  2. As `operator2` (unassigned), navigate to the same URL and run the same console `fetch`.
  3. Signed out, navigate to the same URL and run the same console `fetch`.
- **Expected Results:**
  - `customer1`: UI redirects to `/customer`; console logs `403` (`FORBIDDEN`).
  - `operator2`: UI shows `"You are not assigned to this queue."`; console logs `403` (`FORBIDDEN`).
  - Signed out: UI redirects to `/login`; console logs `401` (`UNAUTHORIZED`).

### `UAT-F11-04` — Persistence & read-only integrity
- **Dimension:** Persistence (`AC-56`, `AC-60`, `NFR-05`)
- **Steps:**
  1. As `operator1`, record today's `Joined`, `Completed`, `Cancelled`, `No-show`, and Waiting/Service time figures on `/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/analytics`.
  2. Reload the browser, click **Logout**, sign back in as `operator1`, and reopen **Analytics**.
  3. Click **Back to queue** and check queue entries.
- **Expected Results:**
  - All counts, durations, and daily rows match identically from PostgreSQL across reload and logout/login.
  - Reading analytics creates or alters zero queue entries.

---

## 4. Part C — New Sprint 3 Cases: F-12 (Appointment Booking & Slots)

### `UAT-F12-01` — Normal journey (Create slot, browse/book, view/cancel, rebook & close slot)
- **Dimension:** Normal journey (`AC-63`–`AC-66`, `AC-68`, `AC-69`, `AC-72`)
- **Steps:**
  1. **Create slot:** As `operator1`, open **General Inquiry Desk → Slots** (`/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots`). Create a slot for **tomorrow** at `10:00`, duration `30`, capacity `2`, and click **Create slot**.
  2. **Browse & book:** As `customer1`, open **Available Queues → Book a time** on General Inquiry Desk, select **tomorrow**, verify `10:00 – 10:30` shows `2 places left`, click **Book** → **Confirm booking**.
  3. **View & cancel:** Click **View my appointments** (`/customer/appointments`), confirm the booking under **Upcoming** (`Booked`, `"Check in between 09:45 and 10:15."`), click **Cancel booking**, then return to **Book a time** and rebook `10:00 – 10:30`.
  4. **Close slot preserves existing booking:** As `operator1` on **Slots** (date = tomorrow), click **Close slot** on `10:00 – 10:30`. Reload `customer1`'s **My appointments**.
  5. *(Optional live check-in note)* Because booking closes 60 min before start (`BR-28`) and check-in opens 15 min before start (`BR-31`), if testing live check-in during the window, create a slot ~65 min ahead and book immediately, then click **Check in** once inside `[startsAt − 15 min, startsAt + 15 min]` to confirm a `WAITING` entry with a `Priority` badge is created and called ahead of `NORMAL` walk-ins.
  6. **Clean-up:** Cancel `customer1`'s test booking before `UAT-F12-02` (or keep it for Step 2 of `UAT-F12-02`).
- **Expected Results:**
  - Step 1: Notice `"Slot created for 10:00 on YYYY-MM-DD."`; slot shows `0 of 2 booked · Open`.
  - Step 2: Confirm panel `"Book 10:00 – 10:30 at General Inquiry Desk?"`; success banner `"Booked 10:00 – 10:30 at General Inquiry Desk."` and `"Check in between 09:45 and 10:15."`; capacity drops to `1 place left`.
  - Step 3: Cancel shows `"Your booking was cancelled."`, moves card to **Past and cancelled** (`Cancelled`), restores `2 places left`; rebooking succeeds (`1 place left`).
  - Step 4: Operator sees `"Slot 10:00 – 10:30 is closed to new bookings."` (`Closed`); `customer1`'s existing booking stays `Booked` and cancellable.

### `UAT-F12-02` — Rule rejection (Slot bounds, duplicate slot/booking, full/closed slot, check-in window)
- **Dimension:** Rule rejection (`AC-63`, `AC-64`, `AC-66`, `AC-68`, `AC-69`, `AC-71`)
- **Steps:**
  1. **Operator slot rules (`operator1` on Slots):**
     - Submit a start time **< 60 min** from now (today).
     - Submit duration `10` (or `130`), then capacity `25`.
     - Submit the exact same date & start time as an existing slot (e.g., tomorrow `10:00`).
  2. **Duplicate booking:** With `customer1` holding an active `BOOKED` appointment on General Inquiry Desk, `operator1` creates a new `OPEN` slot (e.g., tomorrow `11:00`, capacity `1`). `customer1` attempts to book `11:00`.
  3. **Full slot:** `customer2` books the capacity-1 `11:00` slot (`1 place left` → full). Verify `11:00` disappears from bookable slots (or if opened in a second tab before booking, confirming fails).
  4. **Closed slot race:** `operator1` creates a `12:00` slot (tomorrow, capacity `2`). After `customer2` cancels their `11:00` booking, `customer2` clicks **Book** on `12:00` (leaving confirmation panel open); `operator1` clicks **Close slot** on `12:00`; `customer2` clicks **Confirm booking**.
  5. **Outside check-in window (API check as `customer1`):** First list `customer1`'s booked appointment ID and attempt an early check-in via DevTools Console:
     ```js
     (async () => { const list = await (await fetch('/api/me/appointments', { credentials: 'same-origin' })).json(); const booked = list.data.appointments.find(a => a.effectiveStatus === 'BOOKED'); console.log('Target appointment:', booked?.id); const csrf = decodeURIComponent((document.cookie.match(/(?:^|;\s*)qms_csrf=([^;]+)/) || [,''])[1]); const r = await fetch(`/api/me/appointments/${booked.id}/check-in`, { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrf } }); console.log(r.status, await r.json()); })();
     ```
  6. **Clean-up:** Cancel any remaining test bookings for `customer1` and `customer2`.
- **Expected Results:**
  - Step 1:
    - `< 60 min`: `"Choose a start at least 60 minutes from now, a duration of 15–120 minutes and a capacity of 1–20."` (`400`)
    - Duration/capacity: `"Duration must be a whole number of minutes from 15 to 120."` / `"Capacity must be a whole number from 1 to 20."`
    - Duplicate start: `"A slot already starts at that time."` (`409 DUPLICATE_SLOT`)
  - Step 2: `"You already have an appointment for this queue."` (`409 DUPLICATE_BOOKING`).
  - Step 3: Full slot is hidden from customer slot listing; stale confirmation returns `"That time is now full. Please choose another."` (`409 SLOT_FULL`).
  - Step 4: `"That time is no longer taking bookings."` (`409 SLOT_CLOSED`); no appointment created.
  - Step 5: Console prints `409` with `error.code === "CHECK_IN_WINDOW_CLOSED"`; appointment remains `BOOKED` and no queue entry is created.

### `UAT-F12-03` — Forbidden role & cross-customer appointment ownership
- **Dimension:** Forbidden role / ownership (`AC-63`, `AC-68`, `AC-69`)
- **Preconditions:** `customer1` has 1 active `BOOKED` appointment (copy its UUID via the snippet in Step 4a below).
- **Steps:**
  1. **Customer on operator slots (`customer1`):** Navigate to `https://qms-1036193964355.asia-southeast1.run.app/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots`, then run in DevTools Console:
     ```js
     (async () => { const csrf = decodeURIComponent((document.cookie.match(/(?:^|;\s*)qms_csrf=([^;]+)/) || [,''])[1]); const g = await fetch('/api/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots?date=2026-12-20', { credentials: 'same-origin' }); console.log('GET slots:', g.status, await g.json()); const p = await fetch('/api/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify({ startsAt: '2026-12-20T03:00:00.000Z', durationMinutes: 30, capacity: 2 }) }); console.log('POST slots:', p.status, await p.json()); })();
     ```
  2. **Unassigned operator (`operator2`):** Navigate to `https://qms-1036193964355.asia-southeast1.run.app/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots` and run in DevTools Console:
     ```js
     (async () => { const r = await fetch('/api/operator/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/slots?date=2026-12-20', { credentials: 'same-origin' }); console.log(r.status, await r.json()); })();
     ```
  3. **Operator on customer booking (`operator1`):** Navigate to `https://qms-1036193964355.asia-southeast1.run.app/customer/appointments` and `https://qms-1036193964355.asia-southeast1.run.app/customer/queues/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/book`.
  4. **Cross-customer ownership (`customer2` targeting `customer1`'s appointment):**
     - (a) In Window A (`customer1`), print `customer1`'s `BOOKED` appointment ID:
       ```js
       (async () => { const j = await (await fetch('/api/me/appointments', { credentials: 'same-origin' })).json(); console.log(j.data.appointments.map(a => ({ id: a.id, status: a.effectiveStatus, startsAt: a.startsAt }))); })();
       ```
     - (b) In Window B (`customer2`), replace `<CUSTOMER1_APPT_ID>` and run:
       ```js
       (async () => { const id = '<CUSTOMER1_APPT_ID>'; const csrf = decodeURIComponent((document.cookie.match(/(?:^|;\s*)qms_csrf=([^;]+)/) || [,''])[1]); for (const action of ['cancel', 'check-in']) { const r = await fetch(`/api/me/appointments/${id}/${action}`, { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrf } }); console.log(action, r.status, await r.json()); } })();
       ```
- **Expected Results:**
  - Step 1: UI redirects to `/customer`; both `GET` and `POST` log `403` (`FORBIDDEN`).
  - Step 2: UI shows `"You are not assigned to this queue."`; console logs `403` (`FORBIDDEN`).
  - Step 3: UI redirects to `/operator`.
  - Step 4: Both `cancel` and `check-in` return `404` (`RESOURCE_NOT_FOUND` — no existence leak); `customer1`'s booking stays `Booked` and never appears on `customer2`'s **My appointments**.

### `UAT-F12-04` — Persistence of slots & bookings across reload and logout/login
- **Dimension:** Persistence (`AC-63`, `AC-66`, `NFR-05`)
- **Steps:**
  1. `operator1` creates an `OPEN` slot 2 days ahead (e.g., `14:00`, duration `30`, capacity `3`) and `customer1` books it.
  2. Both `operator1` (**Slots**, date = 2 days ahead) and `customer1` (**My appointments** and **Book a time**) reload their browser tabs.
  3. Both users click **Logout**, close and reopen their browser windows, and sign back in.
  4. Clean up by cancelling `customer1`'s test booking and clicking **Close slot** on the test slot.
- **Expected Results:**
  - After both reload and fresh login, `operator1` still sees the `14:00` slot (`1 of 3 booked · Open`) and `customer1`'s `Booked` appointment.
  - `customer1` still sees the appointment under **Upcoming** (`Booked`) with unchanged date/time and check-in window, and **Book a time** shows `2 places left`.

---

## 5. Part D — GitHub Issue Reply Template (for FeedbackLoop)

FeedbackLoop can copy and paste this template directly as a reply on our Final UAT GitHub Issue:

```markdown
## Independent UAT Re-test Sign-off — QMS (`v3.0`)

- **Tester:** <Name / GitHub handle(s)>
- **Date:** <YYYY-MM-DD (Asia/Bangkok)>
- **Version:** Commit SHA `c726514` · Cloud Run revision `qms-00009-tn7` (verified via `GET /api/health`)
- **Browser(s) & Viewport(s):** <e.g., Chrome 131 on 1280 px & 360 px>

### Case Results

| Case ID | Expected | Actual | Result (`PASS` / `FAIL` / `BLOCKED`) |
|---|---|---|---|
| UAT-01 | Full join → Counter 1 Call Next → Start → Complete | | |
| UAT-02 | Duplicate same-queue join rejected (`BR-05`) | | |
| UAT-03 | Closed queue hidden & direct join `409 QUEUE_NOT_AVAILABLE` (**#66 re-test on `v3.0`**) | | |
| UAT-04 | Priority-aware FIFO & empty counter Call Next (`409 NO_WAITING_ENTRIES`) | | |
| UAT-05 | Customer/operator role separation & cross-customer `404` | | |
| UAT-06 | Unassigned operator (`operator2`) denied | | |
| UAT-07 | Persistence across reload, re-login & Cloud Run check (**UATF-02 re-test**) | | |
| UAT-08 | Login parity, logout, `429` throttling (throwaway email) & security headers | | |
| UAT-F11-01 | Analytics normal journey (7-day default, single-day, empty, 360/1280 px) | | |
| UAT-F11-02 | Analytics rule rejections (`from > to`, > 31 days, missing, API `400`) | | |
| UAT-F11-03 | Analytics forbidden role / unassigned operator (`403` / `401`) | | |
| UAT-F11-04 | Analytics persistence & read-only behavior across reload / re-login | | |
| UAT-F12-01 | Slot create, customer book, view, cancel, rebook & close slot | | |
| UAT-F12-02 | Slot & booking rule rejections (`<60m`, duplicate, full, closed, check-in window) | | |
| UAT-F12-03 | Slots & appointments forbidden role / cross-customer ownership (`403` / `404`) | | |
| UAT-F12-04 | Slots & bookings persistence across reload / re-login | | |

### Defects Re-tested / New Findings
- `#66` (`DEF-66`, Closed-queue guard on `v3.0`): <PASS — ready to close / FAIL — details>
- `UATF-02` (`UAT-07` Cloud Run persistence): <PASS / BLOCKED — details>
- New defects (if any): <None / link issue(s) — never include passwords or cookies>

### Overall Acceptance Decision
- [ ] **ACCEPTED** — All critical/major journeys passed; zero open Major or Critical defects (`AC-79` met).
- [ ] **ACCEPTED WITH MINOR NOTES** — Minor defects only (listed above); zero open Major or Critical defects.
- [ ] **REJECTED / BLOCKED** — Open Major/Critical defect or blocker (see above).
```

---

## 6. Part E — Final Defect Register

Allowed `Triage` values: `accepted defect` | `duplicate` | `not-defect` | `enhancement`.

| ID | Severity | Triage | Affected behavior | Fix version | Re-test result | Open blockers |
|---|---|---|---|---|---|---|
| `UATF-01` | Minor (Ops Incident) | `not-defect` | `GET /api/health` returned `database: unavailable` and login returned `500` during initial Lab 6 test because Cloud SQL `qms-pg` had been stopped to save credit | Ops action 2026-11-25 (`qms-pg` set to `ALWAYS`; documented in [deployment.md](../../labs/lab-05/deployment.md) §9.6, §13.4) | **PASS** (re-tested 2026-11-26 on `e304cd9`) | None |
| `UATF-02` | Minor | `accepted defect` | Lab 6 `UAT-07` Parts 2–3 assumed local Docker/server restart instead of Cloud Run (`BLOCKED` during Lab 6) | Final UAT Pack (`docs/sprints/sprint-3/final-uat.md`, `v3.0` Cloud Run persistence steps) | **PASS**: `UAT-07` Part 1 and Part 2 passed on `v3.0-rc1` (2026-12-09, FeedbackLoop); entry 30 stayed `WAITING` across the Cloud Run restart `qms-00009-tn7` → `qms-00010-s92` | None |
| `DEF-66` (#66) | Major | `accepted defect` | `CLOSED` queue (`Specialized Consultation`) accepted direct join requests instead of `409 QUEUE_NOT_AVAILABLE` (`BR-08`) on `sprint1-staging` / `qms-bugbash` | `9a717e2` / PR #69 (`1afadd3`) on `sprint1-staging`; the guard is present on `v3.0-rc1` (`c726514`): production returned `409 QUEUE_NOT_AVAILABLE` in the post-deploy check | **PASS**: closed by @Worapol360 on 2026-11-28 after the bug-bash re-test; re-confirmed by FeedbackLoop with `UAT-03` on `v3.0-rc1` (2026-12-09): direct join `409 QUEUE_NOT_AVAILABLE` | None |
| — | — | — | No new defect was reported in the final UAT (16/16 PASS, decision ACCEPTED) | — | — | None |
| `QMS-F01` | Minor | `accepted defect` (fixed) | Team-found, not reported by the partner: the login page and the customer and operator footers showed "QMS · Release v1.1" on `v3.0-rc1` (visible in the partner's UAT screenshots) | PR #98: shared `RELEASE_LABEL` = "QMS · Release v3.0" (RED 0/3 → GREEN 3/3, client 177/177); ships in `v3.0` | PASS on `v3.0` (2026-12-09): the deployed bundle shows "Release v3.0" and no "Release v1.1" ([evidence/v3.0-postdeploy.txt](./evidence/v3.0-postdeploy.txt) §3) | None (text only) |

---

## 7. Part F — Reciprocal Re-test of FeedbackLoop's Final Build

Record here if **FeedbackLoop** asks the QMS team to re-test their final release build:

| Date | Partner Repo / Version | Scope Checked | Findings / Issues Filed | Our Decision |
|---|---|---|---|---|
| 2026-12-09 | — | Not requested: FeedbackLoop has not asked the QMS team to re-test their final build as of 2026-12-09 | — | — |

---

## 8. Revision History

| Version | Date | Author | Reviewer | Change |
|---|---|---|---|---|
| 1.0 | 2026-12-09 | `@Khwanklao` | `@TeekhathatTT` | Initial Final Independent UAT Re-test Package for `AC-79` (`HARD-010`, Final Handout Part D): updates Lab 6 `UAT-01`–`UAT-08` for Sprint 2/3 & Cloud Run (`UATF-02`), scopes `#66` (`DEF-66`) re-test to the deployed `v3.0` production URL, adds F-11 and F-12 UAT cases across all four dimensions with DevTools `fetch(...)` one-liners, and adds the FeedbackLoop sign-off template, Final Defect Register, and reciprocal re-test table. |
| 1.1 | 2026-12-09 | `@TeekhathatTT` | `@Khwanklao` | Fills the build after the `v3.0-rc1` deploy (#81): `<BASE_URL>` (18 places), `<COMMIT_SHA>` and `<REVISION_NAME>` now name https://qms-1036193964355.asia-southeast1.run.app, `c726514` and `qms-00009-tn7`. Target Release was: "`v3.0` Cloud Run Production URL (`<BASE_URL>`) — **#66 (`DEF-66`) is re-tested directly on the deployed `v3.0` production URL only (`qms-bugbash` is not reopened).**". Status was: "Ready for partner handoff upon `v3.0` deployment (`AC-79` remains open until FeedbackLoop submits sign-off and `#66` is closed)". `DEF-66` row: #66 was already closed on 2026-11-28 after FeedbackLoop's PASS on `qms-bugbash`, so the row no longer blocks `AC-79`. It was: "| `DEF-66` (#66) | Major | `accepted defect` | `CLOSED` queue (`Specialized Consultation`) accepted direct join requests instead of `409 QUEUE_NOT_AVAILABLE` (`BR-08`) on `sprint1-staging` / `qms-bugbash` (`main` never affected) | `9a717e2` / PR #69 (`1afadd3`) on `sprint1-staging`; verified intact on `v3.0` (`main`) | *Pending partner re-test (`UAT-03` directly on deployed `v3.0` production URL)* | **Blocks `AC-79` (`HARD-010`)** until FeedbackLoop confirms `PASS` on `v3.0` and closes `#66` |" |
| 1.2 | 2026-12-09 | `@TeekhathatTT` | `@Khwanklao` | Adds §9 with FeedbackLoop's results (16/16 PASS, decision ACCEPTED) and the coverage notes. Fills the register: `UATF-02` and `DEF-66` re-test results were "*Pending partner re-test (`UAT-07`)*" and "*Pending partner re-test (`UAT-03` directly on deployed `v3.0` production URL)*"; the new-defect placeholder row and the Part F "*TBD*" row are replaced. Previous rows: `| `UATF-02` | Minor | `accepted defect` | Lab 6 `UAT-07` Parts 2–3 assumed local Docker/server restart instead of Cloud Run (`BLOCKED` during Lab 6) | Final UAT Pack (`docs/sprints/sprint-3/final-uat.md`, `v3.0` Cloud Run persistence steps) | *Pending partner re-test (`UAT-07`)* | None (persistence independently verified in C-05 & RC1; awaiting FeedbackLoop sign-off) |` / `| `DEF-66` (#66) | Major | `accepted defect` | `CLOSED` queue (`Specialized Consultation`) accepted direct join requests instead of `409 QUEUE_NOT_AVAILABLE` (`BR-08`) on `sprint1-staging` / `qms-bugbash` | `9a717e2` / PR #69 (`1afadd3`) on `sprint1-staging`; the guard is present on `v3.0-rc1` (`c726514`): production returned `409 QUEUE_NOT_AVAILABLE` in the post-deploy check | **PASS**: re-tested by FeedbackLoop on `qms-bugbash` (`85653bf`) and #66 closed by @Worapol360 on 2026-11-28; re-confirmation on `v3.0-rc1` via `UAT-03` pending | None |` / `| `<NEW-ID if any>` | `<Critical / Major / Minor>` | `<accepted defect / duplicate / not-defect / enhancement>` | `<Observed behavior & case ID>` | `<Commit SHA / Revision>` | `<PASS / FAIL / Pending>` | `<None / Blocker description>` |` / `| *TBD* | `<partner-repo / commit SHA / URL>` | `<Lab 6 defect re-tests + final sprint features>` | `<None / issue links>` | `<Pending / ACCEPTED / ACCEPTED WITH MINOR NOTES / REJECTED>` |` Adds register row `QMS-F01` (stale footer release label, team-found, PR #98). Header: Version was "1.0" (not bumped in 1.1) and Status was "Handed off to FeedbackLoop on `v3.0-rc1` (`AC-79` remains open until FeedbackLoop posts results and a decision on #84 and the register below shows zero open Major or Critical defects)". §9 sits after §8. |
| 1.3 | 2026-12-10 | `@TeekhathatTT` | `@Khwanklao` | Register row `QMS-F01`: re-test PASS on `v3.0` (`88f6ff5`, `qms-00011-v88`); triage now "`accepted defect` (fixed)". Header Version 1.3. The previous lines are quoted in the appendix at the end. |

## 9. Execution Results (FeedbackLoop, 2026-12-09)

| Field | Value |
|---|---|
| Testers | FeedbackLoop (`@Worapol360`; team members `Worapol360`, `aranedlek`) |
| Date | 2026-12-09 |
| Build | `v3.0-rc1`, commit `c726514`, Cloud Run revision `qms-00009-tn7`; restarted to `qms-00010-s92` (same image) for `UAT-07` Part 2 |
| Recorded on | Issue #84: hand-off, restart notice, results for Part A and `UAT-F11-01`/`02`, then results for the remaining six cases and the decision |
| Evidence | 53 screenshots sent by FeedbackLoop (42 in the first set, including the `/api/health` check, and 11 in the second), kept by the team for the final PDF (#86); not committed because they are partner files |
| **Decision** | **ACCEPTED** (recorded by `@Worapol360` on #84) |

| Case | Result | Partner's recorded observation |
|---|---|---|
| UAT-01 | PASS | Queue 25: `Waiting` → `Called` → `In service` → `Completed` |
| UAT-02 | PASS | Duplicate join refused on queue 26; one active ticket; cleaned up |
| UAT-03 | PASS | Closed queue hidden; direct join `409 QUEUE_NOT_AVAILABLE`; booking page unavailable (`DEF-66`) |
| UAT-04 | PASS | FIFO for queues 27 and 28; empty-queue Call Next `409` with the no-waiting message |
| UAT-05 | PASS | Role and ticket ownership guards on customer and operator routes |
| UAT-06 | PASS | Unassigned `operator2` blocked with the permission message |
| UAT-07 | PASS | History kept across reload and re-login; entry 30 `Waiting` kept across the Cloud Run restart (`UATF-02`) |
| UAT-08 | PASS | Validation, login error parity, signed-out redirect, `429` on `throttle-uat@example.invalid`, security headers on `/api/health` |
| UAT-F11-01 | PASS | 7-day, single-day and empty-range reports; 360 px layout |
| UAT-F11-02 | PASS | Reversed range, over-31-day range; `403` for the unassigned operator |
| UAT-F11-03 | PASS | Summary figures match the daily rows (Asia/Bangkok); `—` for days with no activity |
| UAT-F11-04 | PASS | Report data unchanged after a page reload |
| UAT-F12-01 | PASS | Operator created a slot for 2026-12-10; customer booked it; remaining capacity updated; booking under My appointments as `Booked` |
| UAT-F12-02 | PASS | Second booking in the same queue blocked ("You already have an appointment for this queue."); a date without slots shows "No times are available on this date." |
| UAT-F12-03 | PASS | Customer cancelled; booking under Past and cancelled; operator slot shows `0 of 4 booked` with the cancelled entry |
| UAT-F12-04 | PASS | `operator2` blocked from the slots page; slot creation enforces ≥ 60 minutes ahead, 15–120 minute duration and 1–20 capacity |

### 9.1 Coverage notes (scope executed vs. the written steps)
All 16 case IDs were executed and passed, but for six cases the partner's recorded steps differ from the steps written in §3–§4. This is recorded here, not hidden; nothing below was reported as a failure.

| Case | Written steps not shown in the partner's record | Covered elsewhere (team verification, not partner acceptance) |
|---|---|---|
| UAT-F11-03 | Customer `403` and signed-out `401` on the analytics API (the partner checked summary vs. daily rows instead; the unassigned-operator `403` is in UAT-F11-02) | ANALYTICS tests in `tests.md` §5.1; post-deploy J6.2 (customer `403`) and J6.3 (`operator2` `403`) |
| UAT-F11-04 | Logout and sign-in again before re-reading the report | ANALYTICS tests in `tests.md` §5.1 |
| UAT-F12-02 | Duplicate slot, full slot, closed-slot race, check-in outside the window (slot bounds are in UAT-F12-04) | APPT tests in `tests.md` §5.2; post-deploy J7.5 (`CHECK_IN_WINDOW_CLOSED`) and J7.9 (`SLOT_CLOSED`) |
| UAT-F12-03 | Customer on operator slots (`403`), operator on customer pages, cross-customer cancel/check-in (`404`) (the partner tested a cancellation instead) | APPT tests in `tests.md` §5.2; post-deploy J7.6 (cross-customer `404`) and J7.10 (customer `403`) |
| UAT-F12-04 | Slot and booking still shown after reload and logout/login (the partner tested `operator2` and slot validation instead) | APPT tests in `tests.md` §5.2; post-deploy J0 (persistence across the deploy) |
| UAT-F12-01 | Rebook after cancel, close slot with an existing booking | APPT tests in `tests.md` §5.2; post-deploy J7.7–J7.8 |

Post-deploy checks: [evidence/v3.0-rc1-postdeploy.txt](./evidence/v3.0-rc1-postdeploy.txt).

## Appendix: text replaced in 1.3

Lines exactly as they stood before version 1.3.

> | `QMS-F01` | Minor | `accepted defect` | Team-found, not reported by the partner: the login page and the customer and operator footers showed "QMS · Release v1.1" on `v3.0-rc1` (visible in the partner's UAT screenshots) | PR #98: shared `RELEASE_LABEL` = "QMS · Release v3.0" (RED 0/3 → GREEN 3/3, client 177/177); ships in `v3.0` | Pending: verify on the `v3.0` deploy | None (text only) |
> | Version | 1.2 |
