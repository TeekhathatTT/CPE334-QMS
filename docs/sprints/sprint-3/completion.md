# Sprint 3 Completion Table

One row per acceptance criterion. Status is one of `planned`, `in progress`, `implemented`, `tested` or `accepted`. A row moves to `tested` only after its tests were executed and passed, and to `accepted` only after the change is merged to `main`, tagged and deployed. "Executed verification" lists only tests that were actually run.

## F-11 Operational analytics (issue #44)

Contract v1.0 merged `fba2e2f` (PR #73) · red `eb01c13` · implementation `b289de3` · green `e2ea189` · raw output: [evidence/f11-red-run.txt](./evidence/f11-red-run.txt), [evidence/f11-green-run.txt](./evidence/f11-green-run.txt), [evidence/perf-s3-001.txt](./evidence/perf-s3-001.txt) · captions: [evidence/f11-evidence-notes.md](./evidence/f11-evidence-notes.md)

Not verified for F-11: Firefox/WebKit E2E (F-13); latency on Cloud Run. *(Updated 2026-11-28: the Cloud Run deployment was verified by post-deploy check J6 on `qms-00008-zft`; see [release-candidate.md](./release-candidate.md) §4.)*

| AC | Status | Implementation | Executed verification | Result | Accepted release |
|---|---|---|---|---|---|
| AC-56 | accepted | `analyticsPolicy.summarizeCohort`/`summarizeDurations`, `analyticsService.getQueueAnalytics`, route `GET /api/operator/queues/:queueId/analytics` | ANALYTICS-001, 002, 009 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-57 | accepted | `summarizeCohort` (status buckets; wait only with `calledAt`; service only for `COMPLETED`) | ANALYTICS-003, 004, 009 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-58 | accepted | `bangkokDate`, `parseAnalyticsRange` (UTC+07:00 half-open interval) | ANALYTICS-001, 005 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-59 | accepted | `parseAnalyticsRange` and the strict zod query schema in `routes/operator.ts` | ANALYTICS-001, 006 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-60 | accepted | `requireAuth` → `requireRole(OPERATOR)` → `requireQueueAssignment`; read-only `findMany` | ANALYTICS-007, 008 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-61 | accepted | one indexed read on `QueueEntry_fifo_idx` | PERF-S3-001 (p95 22.0 ms) | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |
| AC-62 | accepted | `client/src/pages/OperatorAnalyticsPage.tsx`, `client/src/api/analytics.ts`, link in `OperatorQueueDetailPage.tsx`, route in `App.tsx` | ANALYTICS-010, 011 (client), ANALYTICS-012 (E2E 1280/360, keyboard), REG-S3-001 | passed at `e2ea189` | `v2.1-rc1` = `7db98f2` (`qms-00008-zft`) |

## F-12 Advance appointment booking

Contract v1.0 merged `fba2e2f` (PR #73) · migration `de412e0` · red `906085f` · implementation and green `52dcfb0` · raw output: [evidence/f12-red-run.txt](./evidence/f12-red-run.txt), [evidence/f12-green-run.txt](./evidence/f12-green-run.txt)

Not verified yet for F-12: AC-72 (UI, issue #79), APPT-018, APPT-019, PERF-S3-002, and any run on Cloud Run.

*Update 2026-12-02 (issue #79):* AC-72, APPT-018 and APPT-019 now pass at `f97520c` ([evidence/f12-ui-red-run.txt](./evidence/f12-ui-red-run.txt), [evidence/f12-ui-green-run.txt](./evidence/f12-ui-green-run.txt), screenshots `f12-01` to `f12-04`). Still not verified: PERF-S3-002, the NFR-11 axe scan of these pages (issue #83), Firefox/WebKit, and Cloud Run.

| AC | Status | Implementation | Executed verification | Result | Accepted release |
|---|---|---|---|---|---|
| AC-63 | tested | `appointmentService.createSlot`; route `POST /api/operator/queues/:queueId/slots` (strict zod body, `requireQueueAssignment`) | APPT-002, 003, 004 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-64 | tested | `appointmentService.closeSlot`; route `PATCH /api/operator/slots/:slotId` | APPT-005 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-65 | tested | `appointmentService.listBookableSlots`, `appointmentPolicy.isBookingWindowOpen`; route `GET /api/queues/:queueId/slots` | APPT-006 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-66 | tested | `appointmentService.bookSlot`; route `POST /api/slots/:slotId/appointments`; migration `20261202120000_f12_appointment_booking` | APPT-001, 007, 008, 020 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-67 | tested | `bookSlot` locks `User` then the slot (`FOR UPDATE OF s`); partial unique index `Appointment_active_customer_slot_uidx` | APPT-009, 010, 017, 020 (15 rounds each) | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-68 | tested | `appointmentService.cancelAppointment`, `appointmentPolicy.isCancellableAt`; route `POST /api/me/appointments/:appointmentId/cancel` | APPT-001, 011 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-69 | tested | `appointmentService.checkInAppointment` + `queueService.createEntryUnderLocks` (PRIORITY); route `POST /api/me/appointments/:appointmentId/check-in` | APPT-001, 012, 013, 014 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-70 | tested | `appointmentPolicy.effectiveStatus`; route `GET /api/me/appointments` | APPT-001, 015 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-71 | tested | `createEntryUnderLocks` (BR-05, BR-06, BR-08) inside the check-in transaction | APPT-016, 017 | passed at `52dcfb0` | pending (branch `feature/final/f12-booking-api`, issue #78; not merged) |
| AC-72 | tested | `client/src/pages/CustomerBookPage.tsx`, `CustomerAppointmentsPage.tsx`, `OperatorSlotsPage.tsx`, `client/src/api/appointments.ts`; links in `AvailableQueues.tsx`, `CustomerLayout.tsx`, `OperatorQueueDetailPage.tsx`; routes in `App.tsx` | APPT-018 (client, 23 tests), APPT-019 (E2E Chromium, 1280/360 px) | passed at `f97520c` | pending (branch `feature/final/79-f12-booking-ui`, issue #79; not merged) |

## F-13 Product hardening and launch readiness

| AC | Status | Implementation | Executed verification | Result | Accepted release |
|---|---|---|---|---|---|
| AC-73 | tested | `server/src/middleware/securityHeaders.ts`, `server/src/app.ts` (`app.disable('x-powered-by')` + headers before all routes), `client/vite.config.ts` `preview.headers` | HARD-001 (`server/tests/f13-security-headers.test.ts`, 6/6), HARD-002 (`e2e/tests/f13-csp.spec.ts`, 2/2 Chromium) | passed on 2026-12-04 (RED [f13-security-red-run.txt](./evidence/f13-security-red-run.txt), GREEN [f13-security-green-run.txt](./evidence/f13-security-green-run.txt)) | pending (`v3.0`) |
| AC-74 | tested | `server/src/middleware/requestLogger.ts` (one JSON line per finished response, allow-listed fields `timestamp`, `requestId`, `method`, `path` without query string, integer `status`, numeric `durationMs`) | HARD-003 (`server/tests/f13-access-log.test.ts`, 4/4; full server regression 397/397) | passed on 2026-12-05 (RED `99f48ec` [f13-quality-red-run.txt](./evidence/f13-quality-red-run.txt), GREEN [f13-quality-green-run.txt](./evidence/f13-quality-green-run.txt)) | pending (`v3.0`) |
| AC-75 | tested | `server/prisma/schema.prisma` (`LoginThrottle`), migration `20261204120000_f13_login_throttle`, `server/src/services/loginThrottleService.ts`, `server/src/routes/auth.ts`, `client/src/api/client.ts`, `client/src/pages/LoginPage.tsx` | HARD-004 & HARD-005 (`server/tests/f13-login-throttle.test.ts`, 7/7), HARD-006 (`client/src/test/f13-loginThrottle.test.tsx`, 3/3) | passed on 2026-12-05 (RED [f13-security-red-run.txt](./evidence/f13-security-red-run.txt), [f13-security-concurrency-red-run.txt](./evidence/f13-security-concurrency-red-run.txt); GREEN [f13-security-green-run.txt](./evidence/f13-security-green-run.txt), [f13-security-concurrency-green-run.txt](./evidence/f13-security-concurrency-green-run.txt)) | pending (`v3.0`) |
| AC-76 | tested | `e2e/tests/f13-a11y.spec.ts` (`@axe-core/playwright`, WCAG 2.1 AA tags, `bypassCSP: true` scoped to spec); a11y fixes in `CustomerLayout.tsx`, `OperatorLayout.tsx`, `OperatorQueueDetailPage.tsx` | HARD-007 (`e2e/tests/f13-a11y.spec.ts`, 9/9 screens × `360x800` & `1280x800` on Chromium, Firefox, WebKit; 0 serious, 0 critical) | passed on 2026-12-05 (RED `99f48ec` [f13-quality-red-run.txt](./evidence/f13-quality-red-run.txt), GREEN [f13-quality-green-run.txt](./evidence/f13-quality-green-run.txt)) | pending (`v3.0`) |
| AC-77 | tested | `e2e/playwright.config.ts` (`chromium`, `firefox`, `webkit`, `workers: 1`, `retries: 0`, `timeout: 90_000`), root `package.json` `test:e2e:all-browsers`, client `<Link tabIndex={0}>` WebKit keyboard fix, `keyboard.spec.ts` zero-skip update, `f09-multi-counter.spec.ts` Firefox focus fix | HARD-008: Chromium 38/38, Firefox 38/38, WebKit 38/38 (114/114 passed, 0 failed, 0 skipped) | passed on 2026-12-05 ([f13-quality-green-run.txt](./evidence/f13-quality-green-run.txt)) | pending (`v3.0`) |
| AC-78 | planned (contract v1.0; implementation due 13 December) | — | — | — | — |
| AC-79 | tested | Final UAT pack `final-uat.md`; #66 fix (PR #69) present on `v3.0-rc1` | HARD-010: FeedbackLoop UAT on `v3.0-rc1` (`c726514`), 16/16 PASS, decision ACCEPTED (#84); #66 closed 2026-11-28 | passed on 2026-12-09; zero open Major/Critical ([final-uat.md §6, §9](./final-uat.md)) | pending (`v3.0`) |
| AC-80 | planned (contract v1.0; implementation due 13 December) | — | — | — | — |
| AC-81 | tested | `deployment.md` §14.2–§14.4 runbook; Cloud SQL backups (enabled, 7 retained); rollback with `gcloud run services update-traffic` | HARD-012 (AC-81 part): backup settings, rollback 8.7 s (≤ 10 min), roll forward 7.3 s, no data loss, plus a restore rehearsal | passed on 2026-12-04 against `7db98f2` / `qms-00008-zft` ([evidence/ops-rehearsal-2026-12-04.txt](./evidence/ops-rehearsal-2026-12-04.txt)) | pending (`v3.0`) |
| AC-82 | planned (contract v1.0; implementation due 13 December) | — | — | — | — |

## Revision history

| Date | Change |
|---|---|
| 2026-11-28 | First version (issue #44). Every Sprint 3 AC is `planned`. |
| 2026-11-28 | F-11 rows AC-56 to AC-62 changed from "planned (contract v1.0 pending review)" to "tested", with the executed verification at `e2ea189`. |
| 2026-11-28 | F-11 rows: "Accepted release" changed from "pending release" to the deployed `7db98f2` / `qms-00008-zft` (PR #75, post-deploy J6 passed). The status stays `tested` until the tag is pushed. |
| 2026-11-28 | F-11 rows AC-56 to AC-62 changed from `tested` to `accepted`: merged to `main` in PR #75, tagged `v2.1-rc1`, deployed as `qms-00008-zft`, post-deploy J6 passed. The previous "Accepted release" text was "deployed `7db98f2` (`qms-00008-zft`); tag `v2.1-rc1` pending". |
| 2026-12-02 | F-12 rows AC-63 to AC-71 changed from "planned (contract v1.0; implementation due 13 December)" to `tested`, with the executed verification at `52dcfb0` (issue #78). The previous Implementation, Executed verification, Result and Accepted release cells were "—". AC-72 stays `planned` (issue #79). |
| 2026-12-02 | AC-72 row changed from "planned (contract v1.0; implementation due 13 December)" to `tested` at `f97520c` (issue #79). The previous Implementation, Executed verification, Result and Accepted release cells were "—". |
| 2026-12-04 | AC-81 row changed from "planned (contract v1.0; implementation due 13 December)" to `tested` (issue #80, GCP rehearsal). The previous Implementation, Executed verification, Result and Accepted release cells were "—". |
| 2026-12-04 | AC-73 and AC-75 rows changed from "planned (contract v1.0; implementation due 13 December)" to `tested` at `9a6ebb6` on branch `feature/final/f13-security` (issue #82: HARD-001, HARD-002, HARD-004, HARD-005, HARD-006). The previous Implementation, Executed verification, Result and Accepted release cells were "—". AC-74, AC-76–AC-80 and AC-82 stay `planned`. |
| 2026-12-05 | AC-74, AC-76 and AC-77 rows changed from "planned (contract v1.0; implementation due 13 December)" to `tested` on branch `feature/final/f13-quality` (issue #83: HARD-003 4/4, HARD-007 9/9 per browser × 360/1280 px, HARD-008 114/114 across Chromium/Firefox/WebKit with 0 skips). The previous Implementation, Executed verification, Result and Accepted release cells were "—". AC-78, AC-79, AC-80 and AC-82 stay `planned`. |
| 2026-12-09 | AC-79 row changed from "planned (contract v1.0; implementation due 13 December)" to `tested` (issue #84, FeedbackLoop UAT on `v3.0-rc1`). The previous Implementation, Executed verification, Result and Accepted release cells were "—". |
