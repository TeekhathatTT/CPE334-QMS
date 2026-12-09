# Sprint 3 Test Specification (canonical STS)

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 2026-11-28 | @TeekhathatTT (review: @Khwanklao, pending) | First Sprint 3 STS (issue #44): F-11 (`ANALYTICS-001`–`ANALYTICS-012`, `PERF-S3-001`, `REG-S3-001`), F-12 (`APPT-001`–`APPT-020`, `PERF-S3-002`) and F-13 (`HARD-001`–`HARD-012`). All tests are `planned`. |
| 1.1 | 2026-11-28 | @TeekhathatTT | F-11 executed: results in §5.1. ANALYTICS-009 setup note added. ANALYTICS-012 at 360 px checks the daily cards (UI spec v1.1). |
| 1.2 | 2026-12-02 | @TeekhathatTT | F-12 API executed (issue #78): results in §5.2. |
| 1.3 | 2026-12-02 | @TeekhathatTT | F-12 UI executed (issue #79): results in §5.3. |
| 1.4 | 2026-12-04 | @TeekhathatTT | HARD-012 AC-81 part executed (issue #80): results in §5.4. |
| 1.5 | 2026-12-04 | @Khwanklao | HARD-001, HARD-002, HARD-004, HARD-005 and HARD-006 executed (issue #82): results in §5.5. |
| 1.6 | 2026-12-05 | @Khwanklao | HARD-003, HARD-007 and HARD-008 executed (issue #83): results in §5.6. |
| 1.7 | 2026-12-09 | @TeekhathatTT | HARD-010 executed by FeedbackLoop (issue #84): results in §5.7. |
| 1.8 | 2026-12-09 | @TeekhathatTT | PERF-S3-002 executed: results in §5.8. |
| 1.9 | 2026-12-09 | @TeekhathatTT | HARD-009 run on the final release-candidate commit (issue #81): results in §5.9. |
| 1.10 | 2026-12-10 | @TeekhathatTT | HARD-011 and HARD-012 (AC-82 part) executed on `v3.0` (issues #81, #80): results in §5.10. |

## 1. Conventions

- Levels:
  - Unit: Vitest, pure functions.
  - API+DB: Vitest and supertest against PostgreSQL 16 `qms_test_db`, reset per file.
  - Client: Vitest and React Testing Library, with the API mocked.
  - E2E: Playwright, Chromium unless stated otherwise.
- "Unchanged" means a row snapshot (every column) of the affected tables is identical before and after the request.
- A test counts as passed only after it has been executed. Results go in §5 and in `docs/sprints/sprint-3/completion.md`.
- No existing Sprint 1 or Sprint 2 test may be edited to make a Sprint 3 test pass.

## 2. F-11 Operational analytics

### 2.1 Known dataset `DS-11`

Queue Q = General Inquiry Desk (`aaaaaaaa-…`). Other queue R = Specialized Consultation (`bbbbbbbb-…`). Rows are inserted directly by Prisma with explicit UTC timestamps. Asia/Bangkok = UTC+07:00. "+Ns" means N seconds after `joinedAt`.

| Row | Queue | `joinedAt` (UTC) | Bangkok date | Final status | `calledAt` | `serviceStartedAt` | `completedAt` | Other | Wait s | Service s |
|---|---|---|---|---|---|---|---|---|---|---|
| E1 | Q | 2026-11-20T02:00:00Z | 11-20 | COMPLETED | +300 | +360 | +960 | — | 300 | 600 |
| E2 | Q | 2026-11-20T03:00:00Z | 11-20 | COMPLETED | +120 | +150 | +450 | — | 120 | 300 |
| E3 | Q | 2026-11-21T02:00:00Z | 11-21 | COMPLETED | +600 | +620 | +1520 | — | 600 | 900 |
| E4 | Q | 2026-11-21T04:00:00Z | 11-21 | CANCELLED | — | — | — | `cancelledAt` +200 | — | — |
| E5 | Q | 2026-11-22T02:00:00Z | 11-22 | NO_SHOW | +450 | — | — | `noShowAt` +630, `noShowCount` 1 | 450 | — |
| E6 | Q | 2026-11-22T05:00:00Z | 11-22 | COMPLETED | +900 (latest call) | +960 | +1440 | `noShowAt` +400, `recoveredAt` +500, `noShowCount` 1, `priority` PRIORITY | 900 | 480 |
| E7 | Q | 2026-11-24T02:00:00Z | 11-24 | SERVING | +60 | +90 | — | — | 60 | — |
| E8 | Q | 2026-11-26T09:00:00Z | 11-26 | WAITING | — | — | — | — | — | — |
| E9 | Q | 2026-11-26T16:59:59.999Z | 11-26 | CALLED | +30 | — | — | — | 30 | — |
| X1 | Q | 2026-11-26T17:00:00.000Z | 11-27 (outside) | WAITING | — | — | — | excluded | — | — |
| X2 | Q | 2026-11-19T16:59:59.999Z | 11-19 (outside) | COMPLETED | +100 | +110 | +210 | excluded | — | — |
| X3 | R | 2026-11-21T02:00:00Z | 11-21 | COMPLETED | +50 | +60 | +160 | other queue, excluded | — | — |

Each row uses a different seeded customer where BR-05/BR-06 would matter. Direct inserts bypass the API, so the caps do not apply to them. `queueNumber` values are sequential per queue.

**Expected result** for `from=2026-11-20&to=2026-11-26`:

- `volumes`: `joined` 9, `waiting` 1, `called` 1, `serving` 1, `completed` 4, `cancelled` 1, `noShow` 1, `recovered` 1, `priority` 1.
- `waitTime` samples are [30, 60, 120, 300, 450, 600, 900]: `count` 7, `averageSeconds` 351.4 (2460 / 7 = 351.43), `medianSeconds` 300.0, `p90Seconds` 720.0 (position 5.4, so 600 + 0.4 × 300), `maxSeconds` 900.0.
- `serviceTime` samples are [300, 480, 600, 900]: `count` 4, `averageSeconds` 570.0, `medianSeconds` 540.0, `p90Seconds` 810.0 (position 2.7, so 600 + 0.7 × 300), `maxSeconds` 900.0.
- `daily`:

| date | joined | completed | cancelled | noShow | averageWaitSeconds | averageServiceSeconds |
|---|---|---|---|---|---|---|
| 2026-11-20 | 2 | 2 | 0 | 0 | 210.0 | 450.0 |
| 2026-11-21 | 2 | 1 | 1 | 0 | 600.0 | 900.0 |
| 2026-11-22 | 2 | 1 | 0 | 1 | 675.0 | 480.0 |
| 2026-11-23 | 0 | 0 | 0 | 0 | null | null |
| 2026-11-24 | 1 | 0 | 0 | 0 | 60.0 | null |
| 2026-11-25 | 0 | 0 | 0 | 0 | null | null |
| 2026-11-26 | 2 | 0 | 0 | 0 | 30.0 | null |

### 2.2 Test matrix

| ID | Level | Setup | Input | Expected | AC |
|---|---|---|---|---|---|
| ANALYTICS-001 | Unit | `analyticsPolicy.ts` | `summarizeDurations` with `[]`, `[42]`, the DS-11 wait samples, the service samples, and `[1, 2]` (median 1.5); rounding cases 0.05 → 0.1 and 351.428 → 351.4; `parseAnalyticsRange` with valid, impossible, reversed, 31-day and 32-day ranges; `bangkokDate` at 16:59:59.999Z and 17:00:00.000Z | the values listed; `null` stats for `[]`; `INVALID_ARGUMENT` for the bad ranges | AC-56, AC-58, AC-59 |
| ANALYTICS-002 | API+DB | DS-11, operator1 assigned to Q | `GET /api/operator/queues/Q/analytics?from=2026-11-20&to=2026-11-26` | `200`, deep-equal to the §2.1 expected result (`queueName`, `timezone`, `from`, `to` included) | AC-56 |
| ANALYTICS-003 | API+DB | DS-11 | range 2026-11-23 to 2026-11-23, and range 2026-12-01 to 2026-12-07 | `200`, `joined` 0, all stats `null`, 1 and 7 zero rows respectively | AC-57 |
| ANALYTICS-004 | API+DB | DS-11 | the full range | E8 counts in `volumes.waiting` only. E7 and E9 count in `waitTime` but not `serviceTime`. E4 counts in `cancelled` only. E5 counts in `noShow` and `waitTime`. E6's wait is 900. X1, X2 and X3 are absent. Asserted through per-row variants: remove one row and compare the deltas. | AC-57 |
| ANALYTICS-005 | API+DB | DS-11 | `from=to=2026-11-26`; `from=to=2026-11-27` | the first includes E8 and E9 (`joined` 2) and has exactly 1 daily row; the second includes X1 only (`joined` 1) | AC-58 |
| ANALYTICS-006 | API+DB | — | missing `from`; missing `to`; `2026-11-5`; `2026-02-30`; `from > to`; a 32-day span; `&foo=1`; malformed `queueId` | each `400 INVALID_ARGUMENT` | AC-59 |
| ANALYTICS-007 | API+DB | — | no session; customer1; operator2 (unassigned to Q); an unknown UUIDv4 queue as operator1 | `401`; `403`; `403`; `404` | AC-60 |
| ANALYTICS-008 | API+DB | DS-11 | snapshot of `QueueEntry` and `ServiceQueue`, then 3 analytics calls, then a second snapshot | snapshots identical; the response has no `Set-Cookie` change beyond the session refresh rule | AC-60 |
| ANALYTICS-009 | API+DB | DS-11, then one live F-05 lifecycle on a new entry joined "today" | today's range before and after Call Next, Start and Complete | `waitTime.count` and `serviceTime.count` grow by exactly 1 each, with the values from the stored timestamps | AC-56, AC-57 |
| ANALYTICS-010 | Client | mocked API returning the §2.1 result | render `/operator/queues/Q/analytics` | default range is the last 7 days (fixed `Date` in the test); figures render (`5m 51s` for 351.4 s, `—` for `null`); the table has a caption and 7 rows; the link from the queue page exists | AC-62 |
| ANALYTICS-011 | Client | mocked `400`, `403`, `404`, network error, empty result; client validation | submit the form | the §2.3 messages; Retry refetches; reversed and 32-day ranges are blocked client-side with messages; the busy state disables the button | AC-62 |
| ANALYTICS-012 | E2E | seeded DB; operator1 runs a journey (join, call, start, complete) to create data for today | open the queue, click **Analytics**, then **Show report** | joined ≥ 1 and completed ≥ 1 shown; keyboard-only path; no horizontal overflow at 360 × 800 and 1280 × 800; screenshots `f11-*.png` | AC-62 |
| PERF-S3-001 | Perf | 1,000 entries across 31 days in Q (mixed statuses) | 100 timed `GET …/analytics` at the 31-day range | p95 ≤ 500 ms; raw output saved to `evidence/perf-s3-001.txt` | AC-61 |
| REG-S3-001 | Regression | — | the full server, client and E2E suites | every Sprint 1 and Sprint 2 test passes **unmodified** | AC-62 |

### 2.3 Acceptance coverage

| AC | Tests |
|---|---|
| AC-56 | ANALYTICS-001, 002, 009 |
| AC-57 | ANALYTICS-003, 004, 009 |
| AC-58 | ANALYTICS-001, 005 |
| AC-59 | ANALYTICS-001, 006 |
| AC-60 | ANALYTICS-007, 008 |
| AC-61 | PERF-S3-001 |
| AC-62 | ANALYTICS-010, 011, 012, REG-S3-001 |

### 2.4 Not planned in F-11

- Firefox and WebKit E2E: covered in F-13 (NFR-12).
- Latency on Cloud Run: post-deploy checks are functional only.
- Analytics under concurrent writes beyond ANALYTICS-009: the endpoint is a single READ COMMITTED read and holds no locks.

## 3. F-12 Advance appointment booking

All `planned`. Implementation is due 13 December.

| ID | Level | Scenario | AC |
|---|---|---|---|
| APPT-001 | Unit | Window helpers: booking open and close, cancel cutoff, check-in open and close, and `effectiveStatus` at boundary instants (exact, −1 ms, +1 ms) | AC-66, AC-68–AC-70 |
| APPT-002 | API+DB | Operator creates a slot: `201`, row persisted `OPEN` | AC-63 |
| APPT-003 | API+DB | Slot validation: duration 14 or 121, capacity 0 or 21, `startsAt` in 59 minutes, extra field → `400`; same `startsAt` → `409 DUPLICATE_SLOT`; database `CHECK` on capacity | AC-63 |
| APPT-004 | API+DB | Slot access: no session `401`, customer `403`, unassigned operator `403`, unknown queue `404` | AC-63 |
| APPT-005 | API+DB | Close slot `200` and idempotent; booking a closed slot → `409 SLOT_CLOSED`; existing booking can still cancel and check in | AC-64 |
| APPT-006 | API+DB | Customer slot list: only `OPEN`, in-window, not-full slots, ordered, with `remainingCapacity`; `CLOSED` queue → `409` | AC-65 |
| APPT-007 | API+DB | Book success `201`; persisted `BOOKED`; `remainingCapacity` decrements | AC-66 |
| APPT-008 | API+DB | Book rejections: full, closed, 59 minutes ahead, 14 days + 1 minute ahead, second booking in the same queue, `CLOSED` queue. Each returns the code and leaves the rows unchanged. | AC-66 |
| APPT-009 | API+DB concurrency | 15 rounds: 6 customers in parallel on capacity 4 → exactly 4 × `201` and 2 × `SLOT_FULL`; count ≤ capacity; zero deadlocks | AC-67 |
| APPT-010 | API+DB concurrency | 15 rounds: the same customer books 2 slots of one queue in parallel → 1 × `201` and 1 × `DUPLICATE_BOOKING` | AC-67 |
| APPT-011 | API+DB | Cancel before start `200`; place freed; cancel at start → `409 BOOKING_WINDOW_CLOSED`; cancel twice → `409 INVALID_STATE_TRANSITION`; another owner → `404` | AC-68 |
| APPT-012 | API+DB | Check-in inside the window `201`: entry `WAITING`, `priority` PRIORITY, next `queueNumber`; appointment `CHECKED_IN` and linked | AC-69 |
| APPT-013 | API+DB | Check-in at −16 minutes and +16 minutes → `409 CHECK_IN_WINDOW_CLOSED`; a second check-in → `409 INVALID_STATE_TRANSITION` | AC-69 |
| APPT-014 | API+DB cross-feature | A checked-in entry is called before an older `NORMAL` entry (F-10). It appears in F-11 analytics. Cancelling it through F-07 does not change the appointment. | AC-69 |
| APPT-015 | API+DB | `effectiveStatus` `MISSED` after +15 minutes; stored status stays `BOOKED`; cancel and check-in rejected | AC-70 |
| APPT-016 | API+DB | Check-in blocked by an active entry in the queue, by 2 active entries, or by a `CLOSED` queue → the respective `409`; the appointment stays `BOOKED`; no entry is created | AC-71 |
| APPT-017 | API+DB concurrency | 15 rounds: check-in vs a customer join in the same queue → exactly one active entry; zero deadlocks | AC-67, AC-71 |
| APPT-018 | Client | Booking, my appointments and operator slots: states, messages for every `409`, buttons shown only when allowed | AC-72 |
| APPT-019 | E2E | Operator creates a slot; the customer books, sees it, checks in (slot made relative to now) and sees the queue entry; 360 px and 1280 px | AC-72 |
| APPT-020 | Migration | Partial unique index, `CHECK`s and FKs exist (`pg_indexes`, `pg_constraint`); existing constraints unchanged | AC-66, AC-67 |
| PERF-S3-002 | Perf | 1,000 appointments: list, book, cancel and check-in p95 within NFR-04 | NFR-04 |

## 4. F-13 Product hardening and launch readiness

All `planned`. Due 13 December.

| ID | Level | Scenario | AC |
|---|---|---|---|
| HARD-001 | API | `GET /`, `GET /api/health`, `POST /api/auth/login` (401) and an unknown API route return the NFR-09 headers; no `X-Powered-By`; HSTS only when `NODE_ENV=production` | AC-73 |
| HARD-002 | E2E | The customer and operator journeys log zero CSP violations (`page.on('console')` and `securitypolicyviolation`) | AC-73 |
| HARD-003 | API | One JSON log line per request with the allow-listed fields; the auth tests' captured logs contain no password, cookie value, CSRF token or hash | AC-74 |
| HARD-004 | API+DB | 5 failures then the 6th attempt with the correct password → `429` with `Retry-After`; after the window passes (rows updated to an old `windowStart`) login succeeds and the counter resets | AC-75 |
| HARD-005 | API+DB | An unknown email gives the same status sequence; the IP limit triggers at the 21st failure across emails; the counters survive an app restart (new app instance, same DB) | AC-75 |
| HARD-006 | Client | The login page shows the `429` message with minutes rounded up | AC-75 |
| HARD-007 | E2E + axe | NFR-11 screens at 360 px and 1280 px: zero `serious` or `critical` violations | AC-76 |
| HARD-008 | E2E | `npm run test:e2e:all-browsers` passes on Chromium, Firefox and WebKit with zero skips; counts recorded per browser | AC-77 |
| HARD-009 | Release | On the tagged release candidate, all suites and all `PERF-*` scripts pass; SHA and counts recorded | AC-78 |
| HARD-010 | UAT | #66 re-tested by the partner team on the deployed build and closed; defect list shows zero open Major or Critical | AC-79 |
| HARD-011 | Release | Migrate before deploy; revision, digest, tag and commit match; post-deploy journeys for Sprint 1 and F-07–F-12 pass; persistence check | AC-80 |
| HARD-012 | Ops | Backups on (retention ≥ 7 days); rollback rehearsal timed ≤ 10 minutes; README and `deployment.md` current; clean-checkout setup works | AC-81, AC-82 |

## 5. Execution results

No Sprint 3 test has been executed yet. Results will be added here with commit SHAs: F-11 RED, F-11 GREEN, then F-12 and F-13.

*Rev. 1.1 (2026-11-28):* F-11 was executed. See §5.1. F-12 and F-13 are still `planned`.

### 5.1 Execution results (F-11)

| Run | Commit | Server | Client | E2E (Chromium) | Raw output |
|---|---|---|---|---|---|
| RED | `eb01c13` | F-11: 0/18 (8 API tests failed with `404`; the unit file failed to load because `analyticsPolicy` did not exist). Existing tests: 280/280. | F-11: 0/10. Existing tests: 138/138. | ANALYTICS-012 failed (no Analytics link) | [evidence/f11-red-run.txt](./evidence/f11-red-run.txt) |
| GREEN | `e2ea189` | 298/298 (22 files) | 148/148 (10 files) | 26/26 | [evidence/f11-green-run.txt](./evidence/f11-green-run.txt) |
| PERF-S3-001 | `e2ea189` | p50 19.1 ms, **p95 22.0 ms**, max 24.5 ms (target ≤ 500 ms). PASS. | — | — | [evidence/perf-s3-001.txt](./evidence/perf-s3-001.txt) |

| ID | Result |
|---|---|
| ANALYTICS-001 – ANALYTICS-009 | passed (`e2ea189`) |
| ANALYTICS-010, ANALYTICS-011 | passed (`e2ea189`) |
| ANALYTICS-012 | passed (`e2ea189`) |
| PERF-S3-001 | passed (`e2ea189`) |
| REG-S3-001 | passed (`e2ea189`). No Sprint 1 or Sprint 2 test file was changed. |

Disclosures:
- Two setup bugs in the new F-11 API tests were found at the first green run and fixed in `5e30d5a`. No assertion changed.
  - ANALYTICS-004 now logs operator1 in again after each `resetAndSeed()`, which deletes sessions.
  - ANALYTICS-009 loads DS-11 without its `WAITING` rows E8 and X1. Otherwise FIFO Call Next calls E8 before the new entry, which is correct product behavior, not a bug.
- `543e36c`: the E2E test now uses an exact label match for From/To (`getByLabel('To')` also matched the summary section).
- ANALYTICS-012 found a real layout defect at 360 px: the 7-column table crossed the viewport edge. It was fixed in the UI (`94b214b`; UI spec v1.1). The shared overflow helper was not changed.

### 5.2 Execution results (F-12 API, issue #78)

| Run | Commit | Server | Client | Raw output |
|---|---|---|---|---|
| RED | `906085f` | F-12: 3/56 API tests passed (APPT-020 twice, because the migration `de412e0` was already applied, and one "no rows written" check that holds while the routes do not exist); 53 failed, mostly with `404`. The unit file failed to load because `appointmentPolicy` did not exist. Existing tests: 298/298. | not affected | [evidence/f12-red-run.txt](./evidence/f12-red-run.txt) |
| GREEN | `52dcfb0` | 379/379 (24 files; F-12 81/81: 25 unit, 56 API) | 148/148 (10 files) | [evidence/f12-green-run.txt](./evidence/f12-green-run.txt) |

| ID | Result |
|---|---|
| APPT-001 | passed (`52dcfb0`), `tests/f12-appointment-rule.test.ts` |
| APPT-002 – APPT-017 | passed (`52dcfb0`), `tests/f12-appointment-booking.test.ts`; APPT-009, APPT-010 and APPT-017 ran 15 rounds each with zero deadlocks |
| APPT-020 | passed (`52dcfb0`), `tests/f12-appointment-booking.test.ts` |
| APPT-018, APPT-019, PERF-S3-002 | planned (issue #79 and before the release) |

Disclosures:
- The test helpers `resetAndSeed()` (server) and the E2E database reset now also delete `Appointment` and `AppointmentSlot` rows first, because those tables reference `QueueEntry`, `ServiceQueue` and `User` with `RESTRICT` (`de412e0`). No assertion changed.
- `joinQueue` was refactored so check-in shares its join rules (`createEntryUnderLocks`, feature SDS D-4). The Sprint 1 and Sprint 2 join tests pass unchanged.
- *Added 2026-12-03 (PR #88 review):* a new APPT-008 case checks that a JSON array body (`[]`) is rejected with `400` on book, cancel and check-in. It failed first (`409`), then passed after `requireEmptyBody` rejected arrays. Server suite after the fix: 380/380. The counts in the table above describe `52dcfb0` and are kept as written.

### 5.3 Execution results (F-12 UI, issue #79)

| Run | Commit | Client | E2E (Chromium) | Raw output |
|---|---|---|---|---|
| RED | `4e5f937` | APPT-018: 0/23 (no screens yet). Existing tests: 148/148. | — | [evidence/f12-ui-red-run.txt](./evidence/f12-ui-red-run.txt) |
| GREEN | `f97520c` | 171/171 (11 files; APPT-018 23/23) | 27/27 (APPT-019 1/1) | [evidence/f12-ui-green-run.txt](./evidence/f12-ui-green-run.txt) |

| ID | Result |
|---|---|
| APPT-018 | passed (`f97520c`), `client/src/test/f12-booking.test.tsx` |
| APPT-019 | passed (`f97520c`), `e2e/tests/f12-booking.spec.ts`, Chromium at 1280 px and 360 px; screenshots `evidence/f12-01` to `f12-04` |
| PERF-S3-002 | planned (before the release) |

Disclosures:
- `0326b8a` corrects one expected literal in a new APPT-018 test: the appointment 5 minutes after the fixed clock (10:05) has the check-in window 09:50-10:20, not 10:00-10:30 as written in the RED commit. No other assertion changed, and no existing test was edited.
- APPT-019 was written after the screens (the client tests were the RED step). It inserts a second appointment directly for the check-in part, because booking closes 60 minutes before a slot and check-in opens only 15 minutes before (feature SDS D-2).
- The E2E run rewrites the earlier sprints' screenshots; those changes were discarded so the earlier evidence stays as committed.
- *Added 2026-12-04 (PR #89 review):* APPT-019 now also checks that the operator's Call Next takes the checked-in `PRIORITY` entry before an older `NORMAL` walk-in, and that a slot closed by the operator while the customer is confirming is rejected with "That time is no longer taking bookings." and creates no row (screenshots `f12-05`, `f12-06`). Full Chromium E2E after the change: 27/27; client 171/171. Raw output appended to `evidence/f12-ui-green-run.txt`.

### 5.4 Execution results (F-13 ops, issue #80)

| ID | Result |
|---|---|
| HARD-012 (AC-81 part) | passed on 2026-12-04 on production (`7db98f2`, `qms-00008-zft`): backups enabled with 7 retained; rollback to `qms-00007-vf8` 8.7 s (target ≤ 10 min); roll forward 7.3 s; marker entry readable on both versions; restore rehearsal on a temporary instance with matching row counts. Raw output: [evidence/ops-rehearsal-2026-12-04.txt](./evidence/ops-rehearsal-2026-12-04.txt) |
| HARD-012 (AC-82 part) | rehearsed on 2026-12-02 on `b8c5c5b` ([evidence/clean-checkout-rehearsal.txt](./evidence/clean-checkout-rehearsal.txt)); must be repeated on `v3.0` |

Disclosure: the first rollback attempt was interrupted by the rehearsal script (PowerShell treated gcloud's stderr as an error), so production served `096ab1f` (v2.0) for about one minute before the timed run rolled it forward. No data was lost.

### 5.5 Execution results (F-13 security & login throttling, issue #82)

| Run | Commit / Branch | Server | Client | E2E (Chromium) | Raw output |
|---|---|---|---|---|---|
| RED | `d8996aa` (`feature/final/f13-security`) | F-13: 0/11 (HARD-001: 0/6 missing NFR-09 headers; HARD-004 & HARD-005: 0/5 returned `200`/`401` instead of `429`) | F-13: 0/3 (HARD-006 rendered fallback error text instead of rounded-up minutes) | F-13: 0/2 (HARD-002 failed on missing `Content-Security-Policy` header on `GET /`) | [evidence/f13-security-red-run.txt](./evidence/f13-security-red-run.txt) |
| GREEN | `9a6ebb6` (`feature/final/f13-security`) | **391/391** (26 files; F-13 11/11) | **174/174** (12 files; F-13 3/3) | **29/29** (F-13 2/2) | [evidence/f13-security-green-run.txt](./evidence/f13-security-green-run.txt) |
| RED (review concurrency) | `0b94192` (`feature/final/f13-security`) | `f13-login-throttle.test.ts`: 5/7 (new concurrent bursts failed: 10× `401`/0× `429` email burst; 25× `401`/0× `429` IP burst) | — | — | [evidence/f13-security-concurrency-red-run.txt](./evidence/f13-security-concurrency-red-run.txt) |
| GREEN (review concurrency) | `17ecde9` (`feature/final/f13-security`) | **393/393** (26 files; F-13 13/13; 3 consecutive green throttle runs) | **174/174** (12 files; F-13 3/3) | **29/29** (F-13 2/2) | [evidence/f13-security-concurrency-green-run.txt](./evidence/f13-security-concurrency-green-run.txt) |

| ID | Result |
|---|---|
| HARD-001 | passed (2026-12-04), `server/tests/f13-security-headers.test.ts` (6/6: `GET /`, `GET /api/health`, `POST /api/auth/login` `401`, `GET /api/does-not-exist` `404` in `test`/`development` without HSTS and in `production` with HSTS; no `X-Powered-By`) |
| HARD-002 | passed (2026-12-04), `e2e/tests/f13-csp.spec.ts` (2/2 on Chromium: customer and operator journeys carry the exact NFR-09 CSP header on `GET /` and log zero `securitypolicyviolation` events and zero CSP console errors) |
| HARD-004 | passed (2026-12-05), `server/tests/f13-login-throttle.test.ts` (5 failures → 6th with correct password returns `429 RATE_LIMITED` with `Retry-After` and no `Set-Cookie`; window expiry allows login and clears the `email:` counter; 3 failures + valid login resets counter; 10× `Promise.all` concurrent wrong-password burst per email yields ≤5 `401`s and the rest `429` via atomic `reserveLoginAttempt`) |
| HARD-005 | passed (2026-12-05), `server/tests/f13-login-throttle.test.ts` (unknown email parity; IP limit triggers on 21st failure across 5 emails; counter state survives fresh `createApp()` restart against PostgreSQL; 25× `Promise.all` concurrent burst across 7 emails from one IP yields ≤20 `401`s and the rest `429` via atomic `reserveLoginAttempt`) |
| HARD-006 | passed (2026-12-04), `client/src/test/f13-loginThrottle.test.tsx` (3/3: `Retry-After` 61 → 2 min, 840 → 14 min, 900 → 15 min in `role="alert"` with submit button kept enabled) |
| HARD-003, HARD-007, HARD-008 | planned (issue #83; out of scope for issue #82) |

Disclosures:
- `e2e/playwright.config.ts` now builds and serves the production client bundle via `vite preview` (with `client/vite.config.ts` `preview.headers` emitting the exact NFR-09 headers) instead of Vite dev server, because Vite dev mode injects an inline React Fast Refresh preamble that violates `default-src 'self'`; serving the built bundle verifies HARD-002 against the real production build without weakening the CSP.
- Shared test DB reset helpers (`server/tests/helpers/auth.ts` `resetAndSeed()` and `e2e/helpers/db.ts` `resetDatabase()`) now clear `LoginThrottle` alongside `Session` so IP failures do not accumulate across test files.
- Temporary RED raw-SQL table-existence guards in `server/tests/f13-login-throttle.test.ts` and `server/tests/f13-security-headers.test.ts` were replaced with `prisma.loginThrottle` calls after applying `20261204120000_f13_login_throttle`. No assertion was weakened or removed, and no existing Sprint 1, Sprint 2, or Sprint 3 test file was edited.
- Earlier-sprint screenshots and `docs/sprints/sprint-1/evidence/e2e-run.txt` rewritten by the full Chromium E2E run were restored via `git checkout`.

### 5.6 Execution results (F-13 access logs, axe accessibility & three-browser E2E, issue #83)

| Run | Commit / Branch | Server | Client | E2E (Chromium / Firefox / WebKit) | Raw output |
|---|---|---|---|---|---|
| RED | `99f48ec` (`feature/final/f13-quality`) | F-13 HARD-003: 0/4 (`statusCode` emitted instead of `status`, query string leaked in `path`, `durationMs` formatted as `"16ms"` string) | — | F-13 HARD-007 (Chromium): 1/9 passed (`/login`), 8/9 failed (`footer` `color-contrast` serious on all 8 authenticated screens; `label-content-name-mismatch` serious on `.border-orange-400` and `.border-amber-400` on `/operator/queues/:id`) | [evidence/f13-quality-red-run.txt](./evidence/f13-quality-red-run.txt) |
| GREEN | `f4b0056` (`feature/final/f13-quality`) | **397/397** (27 files; HARD-003 4/4) | **174/174** (12 files) | **Chromium 38/38 · Firefox 38/38 · WebKit 38/38** (**114/114**, 0 failed, 0 skipped; HARD-007 9/9 per browser) | [evidence/f13-quality-green-run.txt](./evidence/f13-quality-green-run.txt) |

Per-browser E2E counts (`HARD-008`, AC-77, NFR-12):

| Browser | Passed | Failed | Skipped | HARD-007 (axe, 9 screens × 360/1280 px) | HARD-002 (CSP) |
|---|---|---|---|---|---|
| Chromium | 38 | 0 | 0 | 9/9 (0 serious, 0 critical) | 2/2 |
| Firefox | 38 | 0 | 0 | 9/9 (0 serious, 0 critical) | 2/2 |
| WebKit | 38 | 0 | 0 | 9/9 (0 serious, 0 critical) | 2/2 |
| **Total** | **114** | **0** | **0** | **27/27** | **6/6** |

| ID | Result |
|---|---|
| HARD-003 | passed (2026-12-05), `server/tests/f13-access-log.test.ts` (4/4: one JSON line per request with allow-listed fields `timestamp`, `requestId`, `method`, `path`, `status`, numeric `durationMs`; query strings stripped from `path`; `requestId` matches `X-Request-Id` and `error.requestId`; zero passwords, bcrypt hashes, session cookies, CSRF tokens, or `Authorization` values logged across `200`/`201`/`204`/`401`/`404`) |
| HARD-007 | passed (2026-12-05), `e2e/tests/f13-a11y.spec.ts` (9/9 screens × `360x800` and `1280x800` = 18 viewport scans per browser across Chromium, Firefox, WebKit; WCAG 2.1 AA tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`; zero `serious` or `critical` violations) |
| HARD-008 | passed (2026-12-05), Chromium 38/38, Firefox 38/38, WebKit 38/38 (114/114 passed, 0 failed, 0 skipped; `workers: 1`, `fullyParallel: false`, `retries: 0`) |

Disclosures:
- **WCAG 2.1 A SC 2.5.3 (`label-content-name-mismatch`) fix & Sprint 2 selector sync:** Fixing the serious axe violation on `/operator/queues/:id` required updating 4 button `aria-label` strings in `client/src/pages/OperatorQueueDetailPage.tsx` so each visible label appears verbatim in its accessible name (`"Mark no-show for queue number N"`, `"Set Priority for queue number N"`, `"Set Normal for queue number N"`, `"Return to queue for queue number N"`, matching existing `"Start Service for queue number N"` and `"Complete Service for queue number N"`). These four accessible-name supersessions are formally recorded in the `2026-12-06` contract revisions ([Sprint 3 UI spec §4](./ui-spec.md#4-f-13-hardening-ui-changes) v1.3, [Sprint 2 UI spec](../sprint-2/ui-spec.md) v4.1, and [F-10 Feature SDS](../../features/sprint-2-f10-priority-queue-policy.md) v1.3), so the selector updates trace directly to the revised contract. Because 5 Sprint 2 test files hardcoded the previous accessible-name strings (`client/src/test/f08-noShow.test.tsx`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f08-no-show.spec.ts`, `e2e/tests/f09-multi-counter.spec.ts`, `e2e/tests/f10-priority-queue.spec.ts`), **only** those exact button `name` query strings were updated; zero assertions or coverage were weakened.
- **Footer color contrast fix:** Darkened the authenticated layout `<footer>` text in `client/src/components/customer/CustomerLayout.tsx` and `client/src/components/operator/OperatorLayout.tsx` from `text-slate-500` to `text-slate-600` (contrast ratio 6.78:1 on `bg-slate-100`, exceeding WCAG 2.1 AA 4.5:1).
- **CSP preserved during axe scans:** `bypassCSP: true` is scoped strictly to `e2e/tests/f13-a11y.spec.ts` (`test.use({ bypassCSP: true })`); the app's NFR-09 CSP headers were never weakened and `e2e/tests/f13-csp.spec.ts` (`HARD-002`) passed 2/2 on all three browsers.
- **Cross-browser fixes for `HARD-008` (zero skips):**
  - Added explicit `tabIndex={0}` on client `<Link>` elements so WebKit includes links in the keyboard Tab order even when Safari's default "Press Tab to highlight each item" setting is off, and removed the two `test.skip(browserName === 'webkit', ...)` calls from `e2e/tests/keyboard.spec.ts` so both keyboard walkthroughs execute and pass on WebKit.
  - Updated `tabTo()` in `e2e/tests/f09-multi-counter.spec.ts` (`COUNTER-018`) to use `Tab`/`Shift+Tab` document-order traversal (matching `e2e/tests/keyboard.spec.ts`), because `body.focus()` is a no-op in Firefox when `Close Counter 2` updates in-place to `Open Counter 2` while retaining focus.
  - Bumped per-test `timeout` in `e2e/playwright.config.ts` from `60_000` to `90_000` (keeping `retries: 0`, `workers: 1`) after WebKit `APPT-019` (`f12-booking.spec.ts`) completed all assertions and timed out at 60.0s during `finally` context teardown; WebKit then passed 38/38 cleanly.
- **New test literal fix:** Corrected the expected HTTP status for `POST /api/auth/logout` in the new `server/tests/f13-access-log.test.ts` from `200` to `204` (matching the actual `204 No Content` contract); no assertion was weakened.
- Earlier-sprint screenshots and `docs/sprints/sprint-1/evidence/e2e-run.txt` rewritten by Playwright were restored via `git checkout`.

### 5.7 Execution results (HARD-010, independent UAT, issue #84)

| ID | Result |
|---|---|
| HARD-010 | passed (2026-12-09): FeedbackLoop ran the final UAT pack on `v3.0-rc1` (`c726514`, `qms-00009-tn7`, restarted to `qms-00010-s92` for UAT-07): 16/16 PASS, decision **ACCEPTED**, recorded on #84. #66 was closed on 2026-11-28 after the partner re-test and re-confirmed by UAT-03. Defect register: zero open Major or Critical. Details and coverage notes: [final-uat.md §6, §9](./final-uat.md) |

### 5.8 Execution results (PERF-S3-002, F-12 performance, before the release #81)

Script `server/tests/nfr/perf-s3-002-appointments.ts` (`npm run test:perf:f12 --workspace=server`), added in `a140180`. Same method as PERF-001 and PERF-S3-001: the real Express app on a local port, sequential HTTP requests with real cookies and CSRF, 100 timed requests per operation (reads also have 5 untimed warm-ups). Dataset: 1,000 appointments in the OPEN queue (800 `BOOKED` and 100 `CANCELLED` on 50 slots tomorrow; 100 `BOOKED` on 10 slots starting 5–14 minutes after setup, one check-in each). Every response is checked.

| Operation | Kind | p50 ms | p95 ms | Target p95 | Result |
|---|---|---|---|---|---|
| `GET /api/me/appointments` (100 rows) | read | 11.6 | 15.1 | ≤ 500 ms | PASS |
| `GET /api/queues/:id/slots?date` (50 slots) | read | 8.9 | 10.5 | ≤ 500 ms | PASS |
| `GET /api/operator/queues/:id/appointments?date` (900+ rows) | read | 51.3 | 69.5 | ≤ 500 ms | PASS |
| `POST /api/slots/:slotId/appointments` (book) | mutation | 13.1 | 17.8 | ≤ 1,000 ms | PASS |
| `POST /api/me/appointments/:id/cancel` | mutation | 10.6 | 15.3 | ≤ 1,000 ms | PASS |
| `POST /api/me/appointments/:id/check-in` | mutation | 14.7 | 18.9 | ≤ 1,000 ms | PASS |

| ID | Result |
|---|---|
| PERF-S3-002 | passed (`a140180`, 2026-12-09, local Docker PostgreSQL 16); raw output [evidence/perf-s3-002.txt](./evidence/perf-s3-002.txt). The "planned" rows in §5.2 and §5.3 are kept as written; this row supersedes them. |

Disclosures:
- The script was written after F-12 was built; it is a measurement, not a TDD step.
- The numbers are from one local machine (host line in the evidence file), like the other `PERF-*` results. AC-78 asks for all `PERF-*` scripts on the release candidate; that full run is recorded separately for #81/#85.

### 5.9 Execution results (HARD-009, final release-candidate run, issue #81)

Commit `14a6fac` (`origin/sprint3-staging` after PR #100; the code that `v3.0` will ship). Local Docker PostgreSQL 16 (`qms_test_db`), 2026-12-09. Raw output: [evidence/v3.0-final-run.txt](./evidence/v3.0-final-run.txt).

| Step | Result |
|---|---|
| Build (server + client) | pass |
| Server (Vitest) | 397/397 (27 files) |
| Client (Vitest + RTL) | 177/177 (13 files) |
| E2E, Chromium + Firefox + WebKit | 114/114, 0 flaky, 0 skipped |
| `PERF-001` | 11/11 operations PASS (worst read p95 42.4 ms, worst mutation p95 76.7 ms) |
| `PERF-S2-001` (F-07) | 5/5 PASS |
| `PERF-S2-002` (F-08) | 4/4 PASS |
| `PERF-S2-003` (F-09) | 5/5 PASS |
| `PERF-S2-004` (F-10) | 4/4 PASS |
| `PERF-S3-001` (F-11) | 1/1 PASS (p95 20.4 ms) |
| `PERF-S3-002` (F-12) | 6/6 PASS (worst read p95 62.8 ms, worst mutation p95 15.6 ms) |

| ID | Result |
|---|---|
| HARD-009 | passed on `14a6fac` (all suites and all 7 `PERF-*` scripts, zero failures or skips). The `v3.0` tag is set after the release PR (#81); any later commit before the tag is docs-only, and the release record will show that the code tree matches `14a6fac`. |

Disclosures:
- The server log shows one `[Unhandled Error] PrismaClientKnownRequestError` under `queue-registration.test.ts`. That test forces the entry insert to fail on purpose to check the rollback; it passes, and the same log line is in earlier runs (`rc1-regression-run.txt`, `f12-green-run.txt`).
- The run rewrites the older evidence files (E2E screenshots, `perf-*.txt` in earlier sprints); those were restored, and only the combined log is added here.
- Local machine paths in the log are replaced with `<repo>`.

### 5.10 Execution results (HARD-011 and HARD-012 AC-82 part, `v3.0`, issues #81 and #80)

| ID | Result |
|---|---|
| HARD-011 | passed on 2026-12-09 on `v3.0` (`88f6ff5`, PR #103, deploy run `48349443996`, revision `qms-00011-v88`, digest `sha256:b289808a…`, `/api/health` version `88f6ff5`, tag `v3.0`). Migrations: 8/8 up to date; no migration was added after `v3.0-rc1`, whose two migrations were applied before that deploy. Post-deploy: Sprint 1 and F-07–F-11 journeys 24/24, F-12 / F-13 / persistence 14/14, F-12 book → check in → call 10/10 (real-time check-in window). Raw output: [evidence/v3.0-postdeploy.txt](./evidence/v3.0-postdeploy.txt). |
| HARD-012 (AC-82 part) | passed on 2026-12-09: fresh clone of `88f6ff5` (the `v3.0` commit), README steps 2–6, then tests and build: migrate 8/8, seed twice, server 397/397, client 177/177, build, dev server `/api/health` ok, seeded login `200`. Raw output: [evidence/v3.0-clean-checkout.txt](./evidence/v3.0-clean-checkout.txt). The "must be repeated on `v3.0`" row in §5.4 is kept as written; this row supersedes it. |

Disclosures:
- The first journey run failed at J1.1 with `409`: customer1 still had UAT-07 entry #30 (partner data) in `CALLED`, and the join rule refused a second active entry, as designed. The entry was read (persistence across the deploy), finished by operator1, and the journeys were run again (evidence §4).
- The clean checkout used new empty databases on the existing local PostgreSQL container (port 5433) instead of `docker compose up`, the same deviation as the 2026-12-02 rehearsal. The tag `v3.0` was pushed after the checks, on the same commit.

## 6. Revision history

| Version | Date | Section | Previous text | Change |
|---|---|---|---|---|
| 1.0 | 2026-11-28 | All | — | First version. |
| 1.1 | 2026-11-28 | §5, header | §5 said "No Sprint 3 test has been executed yet …" (kept). | Adds §5.1 with the F-11 results and disclosures. |
| 1.2 | 2026-12-02 | §5.2, header | — | Adds §5.2 with the F-12 API results (issue #78). |
| 1.3 | 2026-12-02 | §5.3, header | — | Adds §5.3 with the F-12 UI results (issue #79). |
| 1.4 | 2026-12-04 | §5.4, header | — | Adds §5.4 with the issue #80 GCP rehearsal results. |
| 1.5 | 2026-12-04 | §5.5, header | — | Adds §5.5 with the issue #82 F-13 security headers and login throttling results (HARD-001, HARD-002, HARD-004, HARD-005, HARD-006). |
| 1.6 | 2026-12-05 | §5.6, header | — | Adds §5.6 with the issue #83 F-13 access log, axe accessibility scan, and three-browser E2E results (HARD-003, HARD-007, HARD-008) and disclosures. |
| 1.7 | 2026-12-09 | §5.7, header | — | Adds §5.7 with the HARD-010 result (issue #84). |
| 1.8 | 2026-12-09 | §5.8, header | — | Adds §5.8 with the PERF-S3-002 result. The "planned" PERF-S3-002 rows in §5.2 and §5.3 are kept. |
| 1.9 | 2026-12-09 | §5.9, header | — | Adds §5.9 with the HARD-009 final release-candidate run on `14a6fac`. |
| 1.10 | 2026-12-10 | §5.10, header | — | Adds §5.10 with the HARD-011 and HARD-012 (AC-82 part) results on `v3.0`. |
