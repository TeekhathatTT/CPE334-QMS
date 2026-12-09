# Traceability Matrix

> **Version:** 2.9 | **Last Updated:** 2026-12-10 | **Author:** `@Khwanklao` (rev 2.9: `@TeekhathatTT`) | **Reviewer:** `@TeekhathatTT` (rev 2.9: `@Khwanklao`)  
> **Final Release:** `v3.0` (`88f6ff5`, Cloud Run revision `qms-00011-v88`, PR #103, deployed and tagged 2026-12-09; code tree identical to `14a6fac`, where `HARD-009` ran) · release candidate `v3.0-rc1` (`c726514`, `qms-00009-tn7` / restarted `qms-00010-s92`, PR #95)  
> **Prior Accepted Releases:** `v2.1-rc1` (`7db98f2`, `qms-00008-zft`, Sprint 3 F-11) · `v2.0` (`096ab1f`, `qms-00007-vf8`, Sprint 2 F-07–F-10) · `1f34952` (`qms-00006-6bj`, Lab 7 BR-06) · `sprint1-accepted` (`e304cd9`, `qms-00005-5kz`, Sprint 1 baseline)

This matrix maps every functional requirement (`FR-01`–`FR-32`), business rule (`BR-01`–`BR-33`), non-functional requirement (`NFR-01`–`NFR-13`), and acceptance criterion (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`) to its responsible feature, sprint, test IDs, actual test file(s) / measurement, and explicit verification outcome (`PASS`, `FAIL`, `SKIPPED`, or an explicitly qualified `pending` reason — per Final Handout §3.3). Since rev 2.9 every item is `PASS` on `v3.0`; until then the post-release/tag items (`AC-80`, `AC-82`) were labelled with their pending gate. See [change-register.md](./change-register.md) and [sprints/sprint-3/final-uat.md](./sprints/sprint-3/final-uat.md) for Lab 5–7 and Final UAT defects, changes, and approved baseline revisions.

---

## 1. Sprint 1 Baseline & Lab 7 BR-06 Traceability

- **Historical `v2.1-rc1` regression (`13ad8df` / `7db98f2`):** 298/298 server tests (22 files), 148/148 client tests (10 files), 26/26 Playwright E2E Chromium, and 24/24 live post-deploy journeys on `qms-00008-zft`.
- **Final release-candidate verification (`HARD-009` on code commit `14a6fac`, PR #101 `849efd5`, [v3.0-final-run.txt](./sprints/sprint-3/evidence/v3.0-final-run.txt)):** **Build PASS** (server + client), **397/397 server tests (27 files, 0 failed, 0 skipped)**, **177/177 client tests (13 files, 0 failed, 0 skipped)**, **114/114 Playwright E2E across Chromium/Firefox/WebKit (38 each, 0 flaky, 0 skipped)**, and **7/7 `PERF-*` scripts (36/36 operations PASS)** locally against Docker PostgreSQL 16. Any subsequent commit before the `v3.0` tag is docs-only, and the `v3.0` release record will verify that the code tree on `main` matches `14a6fac`. Live `v3.0-rc1` (`c726514`, `qms-00009-tn7` / `qms-00010-s92`): **24/24 + 14/14 post-deploy checks** + `#66` guard (`v3.0-rc1-postdeploy.txt`) and FeedbackLoop independent UAT **16/16 PASS / ACCEPTED** (`final-uat.md`).

### 1.1 Functional Requirements (`FR-01`–`FR-13`)

| Requirement | Feature(s) | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-01 | F-02 | 1 | AC-01, AC-02 | AUTH-001, AUTH-002, AUTH-004, SEC-001 | `server/tests/auth.test.ts`, `server/tests/seed.test.ts`, `server/tests/config.test.ts`, `client/src/test/auth.test.tsx` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-08` PASS) |
| FR-02 | F-02 | 1 | AC-01, AC-03 | AUTH-003, AUTH-005 | `server/tests/auth.test.ts`, `server/tests/csrf.test.ts`, `client/src/test/auth.test.tsx`, `e2e/tests/authorization.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-08` PASS) |
| FR-03 | F-02, F-05 | 1 | AC-03, AC-04, AC-05 | RBAC-001–RBAC-004 | `server/tests/rbac-middleware.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-05`, `UAT-06` PASS) |
| FR-04 | F-03 | 1 | AC-06 | QUEUE-001 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `e2e/tests/customer-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-01`, `UAT-03` PASS) |
| FR-05 | F-04 | 1 | AC-07, AC-08 | QUEUE-002 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `e2e/tests/customer-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J1.1 & `UAT-01` PASS) |
| FR-06 | F-03 | 1 | AC-08, AC-09 | NUMBER-001, NUMBER-002, CONCURRENCY-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`) |
| FR-07 | F-04 | 1 | AC-10 | QUEUE-006, RBAC-005 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/entryDetail.test.tsx`, `e2e/tests/authorization.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J1.5 & `UAT-05` PASS) |
| FR-08 | F-05 | 1 | AC-04, AC-11 | RBAC-004, QUEUE-007 | `server/tests/operator-workflow.test.ts`, `client/src/test/operator.test.tsx`, `e2e/tests/operator-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-04`, `UAT-06` PASS) |
| FR-09 | F-05 | 1 | AC-11, AC-12, AC-13 | FLOW-001–FLOW-003, CONCURRENCY-003 | `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/operator-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J1.2 & `UAT-04` PASS) |
| FR-10 | F-05 | 1 | AC-14 | FLOW-004, FLOW-005 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J1.3 & `UAT-01` PASS) |
| FR-11 | F-05 | 1 | AC-15 | FLOW-006, FLOW-007 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J1.4 & `UAT-01` PASS) |
| FR-12 | F-03, F-04, F-05 | 1 (+ Lab 7) | AC-07, AC-13, AC-16; CR51-AC1–CR51-AC4 | API-001, QUEUE-003, QUEUE-004, QUEUE-008–QUEUE-011, FLOW-005, FLOW-007, CONCURRENCY-004, CONCURRENCY-005, UI-002 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/customer.test.tsx` | **PASS** (`e304cd9`; Lab 7 `1f34952`; `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; `UAT-02`, `UAT-03` PASS) |
| FR-13 | F-01, F-04, F-05 | 1 | AC-08, AC-15 | QUEUE-002, FLOW-002, FLOW-004, FLOW-006, REL-001 | `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/nfr/rel-001.ts` | **PASS** (`e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; J0, END & `UAT-07` PASS) |

F-06 is the cross-cutting verification responsibility for this baseline.

### 1.2 Sprint 1 & Lab 7 Business Rules (`BR-01`–`BR-12`)

| Requirement | Feature(s) | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| BR-01 (rev. 5.0 priority-aware FIFO) | F-05, F-10 | 1 → 2 | AC-11, AC-12, AC-47 | QUEUE-007, FLOW-001, FLOW-002, PRIO-001, PRIO-003, PRIO-004 | `server/tests/operator-workflow.test.ts`, `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts` | **PASS** (`e304cd9` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`) |
| BR-02 | F-03 | 1 | AC-08, AC-09 | NUMBER-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`) |
| BR-03 | F-01, F-03 | 1 | AC-09 | NUMBER-002, CONCURRENCY-001 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`) |
| BR-04 | F-03 | 1 | AC-08, AC-09 | NUMBER-001 | `server/tests/seed.test.ts`, `server/tests/queue-registration.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`; `UAT-07` PASS) |
| BR-05 (rev. 3.0) | F-04, F-07, F-08 | 1 → 2 | AC-07, AC-08, AC-21, AC-30 | QUEUE-003, QUEUE-005, CONCURRENCY-002, CANCEL-010, CANCEL-011, NOSHOW-009 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **PASS** (`e304cd9` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; `UAT-02` PASS) |
| BR-06 (Lab 7 #51, max 2 active entries) | F-04, F-08, F-12 | Lab 7 → 3 | AC-07, CR51-AC1–CR51-AC4, AC-45, AC-71 | QUEUE-008–QUEUE-011, CONCURRENCY-005, UI-002, NOSHOW-021–NOSHOW-023, APPT-016 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `server/tests/f12-appointment-booking.test.ts` | **PASS** (`1f34952` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`) |
| BR-07 | F-02, F-04, F-05 | 1 | AC-04, AC-05, AC-10 | RBAC-004, RBAC-005, QUEUE-006 | `server/tests/rbac-middleware.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`; `UAT-05`, `UAT-06` PASS) |
| BR-08 | F-03, F-04, F-12 | 1 → 3 | AC-06, AC-07, AC-65, AC-71 | QUEUE-001, QUEUE-004, APPT-006, APPT-008, APPT-016 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`; `#66` closed 2026-11-28 & re-confirmed on prod via `v3.0-rc1-postdeploy.txt` §5.3 and `UAT-03` PASS) |
| BR-09 (rev. 3.0) | F-05, F-07, F-08 | 1 → 2 | AC-12, AC-14–AC-16, AC-18, AC-26, AC-29 | FLOW-002, FLOW-004–FLOW-007, CANCEL-001, CANCEL-003, NOSHOW-001, NOSHOW-003, NOSHOW-007, NOSHOW-020 | `server/tests/operator-workflow.test.ts`, `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **PASS** (`e304cd9` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-10 (rev. 4.0 note) | F-05, F-09 | 1 → 2 | AC-13, AC-39 | FLOW-003, COUNTER-008, COUNTER-009, COUNTER-019 | `server/tests/operator-workflow.test.ts`, `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | **PASS** (`e304cd9` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-11 | F-05 | 1 | AC-14, AC-15 | FLOW-002, FLOW-004, FLOW-006 | `server/tests/operator-workflow.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`) |
| BR-12 | F-01, F-03, F-05, F-12 | 1 → 3 | AC-09, AC-12, AC-16, AC-67 | NUMBER-002, CONCURRENCY-001, CONCURRENCY-003, CONCURRENCY-004, APPT-009, APPT-010, APPT-017, APPT-020 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`) |

### 1.3 Non-Functional Requirements (`NFR-01`–`NFR-13`)

| Requirement | Feature(s) | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) / Evidence | Result & Version |
|---|---|---|---|---|---|---|
| NFR-01 (password hashing & no secret leaks) | F-02, F-13; F-06 verifies | 1, 3 | NFR-01 (AC-01, AC-02, AC-74) | SEC-001, AUTH-001, AUTH-002, AUTH-004, HARD-003 | `server/tests/auth.test.ts`, `server/tests/seed.test.ts`, `server/tests/config.test.ts`, `server/tests/f13-access-log.test.ts` | **PASS** (`e304cd9` → `v3.0-rc1` `c726514`; `HARD-003` 4/4 zero secret leaks in logs) |
| NFR-02 (server-side RBAC & CSRF) | F-02, F-05, F-07–F-12; F-06 verifies | 1–3 | NFR-02 (AC-03–AC-05, AC-19, AC-27, AC-37, AC-50, AC-60, AC-63, AC-68) | SEC-002, AUTH-003, AUTH-005, RBAC-001–RBAC-004, CANCEL-004–007, NOSHOW-004–005, COUNTER-004–005, PRIO-008–009, ANALYTICS-007, APPT-004, APPT-005, APPT-008, APPT-011 | `server/tests/csrf.test.ts`, `server/tests/join-csrf.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `server/tests/f09-multi-counter.test.ts`, `server/tests/f10-priority-queue.test.ts`, `server/tests/f11-analytics.test.ts`, `server/tests/f12-appointment-booking.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | **PASS** (`e304cd9` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; post-deploy & `UAT-05`, `UAT-06`, `UAT-F11-02`, `UAT-F12-04` PASS) |
| NFR-03 (concurrency integrity) | F-01, F-03, F-05, F-07–F-10, F-12, F-13 | 1–3 | NFR-03 (AC-09, AC-12, AC-23, AC-32, AC-40, AC-45, AC-51, AC-67, AC-75) | CONCURRENCY-001–005, CANCEL-014, CANCEL-020, NOSHOW-012–014, NOSHOW-022, COUNTER-010–011, PRIO-010–011, APPT-009–010, APPT-017, HARD-004–005 (burst) | `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `server/tests/f09-multi-counter.test.ts`, `server/tests/f10-priority-queue.test.ts`, `server/tests/f12-appointment-booking.test.ts`, `server/tests/f13-login-throttle.test.ts` | **PASS** (`e304cd9` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; note: `NOSHOW-014`/`022` "return wins" branch not observed in 10–20 rounds — see §6) |
| NFR-04 (local p95 performance: read ≤ 500 ms, mutation ≤ 1,000 ms) | F-03–F-05, F-07–F-12 | 1–3 | NFR-04 (AC-44, AC-53, AC-61, AC-78) | PERF-001, PERF-S2-001–004, PERF-S3-001, PERF-S3-002 | `server/tests/nfr/perf-001.ts`, `perf-s2-001-cancel.ts`, `perf-s2-002-no-show.ts`, `perf-s2-003-multi-counter.ts`, `perf-s2-004-priority.ts`, `perf-s3-001-analytics.ts`, `perf-s3-002-appointments.ts`; `v3.0-final-run.txt` | **PASS (local)** — all **7/7 `PERF-*` scripts (36/36 operations) PASS** on final RC `14a6fac` (local Docker PostgreSQL 16; worst read p95 `62.8 ms` ≤ `500 ms`, worst mutation p95 `76.7 ms` ≤ `1,000 ms`, see §1.4; Cloud Run / Cloud SQL production load latency not measured, see §6) |
| NFR-05 (commit durability) | F-01, F-05, F-07–F-10, F-12 | 1–3 | NFR-05 (AC-08, AC-15, AC-23, AC-32, AC-36, AC-40, AC-48, AC-51, AC-80) | REL-001, Check C-05, `v3.0-rc1` J0 & END, `UAT-07` | `server/tests/nfr/rel-001.ts`, `docs/labs/lab-05/deployment.md` §12, `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt`, `docs/sprints/sprint-3/final-uat.md` | **PASS** (`REL-001` WAL crash recovery PASS; C-05 PASS; `v3.0-rc1` J0 marker #19 persisted across `qms-00008-zft` → `qms-00009-tn7`; `UAT-07` entry #30 persisted across restart `qms-00009-tn7` → `qms-00010-s92`) |
| NFR-06 (360 px & 1280 px responsive, no horizontal overflow) | F-04, F-05, F-07–F-12 | 1–3 | NFR-06 (AC-24, AC-33, AC-42, AC-43, AC-54, AC-55, AC-62, AC-72) | UI-001, CANCEL-019, NOSHOW-019, COUNTER-018, PRIO-018, ANALYTICS-012, APPT-019 | `e2e/tests/responsive.spec.ts`, `f07-cancellation.spec.ts`, `f08-no-show.spec.ts`, `f09-multi-counter.spec.ts`, `f10-priority-queue.spec.ts`, `f11-analytics.spec.ts`, `f12-booking.spec.ts` | **PASS** on **Chromium, Firefox, WebKit** (`14a6fac`, `v3.0-final-run.txt`, 0 overflow, 0 flaky, 0 skipped) |
| NFR-07 (reproducible local setup & seed) | F-01, F-09, F-13 | 1–3 | NFR-07 (AC-44, AC-82) | SETUP-001, COUNTER-013, HARD-012 (AC-82) | `server/tests/seed.test.ts`, `server/tests/f09-multi-counter.test.ts`, `docs/sprints/sprint-3/evidence/clean-checkout-rehearsal.txt` | **PASS** — `SETUP-001` & `COUNTER-013` on `14a6fac`; `AC-82` clean checkout of `v3.0` (`88f6ff5`): 397 server, 177 client, build (`docs/sprints/sprint-3/evidence/v3.0-clean-checkout.txt`) |
| NFR-08 (role workflows & privacy isolation) | F-02, F-04, F-05, F-07–F-12 | 1–3 | NFR-08 | QUEUE-006, RBAC-004, RBAC-005, FLOW-009, FLOW-010, F-07–F-12 E2E | `e2e/tests/customer-flow.spec.ts`, `operator-flow.spec.ts`, `authorization.spec.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/f07..f12*.spec.ts` | **PASS** (`e304cd9` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` → `14a6fac`, 3 browsers) |
| NFR-09 (HTTP security headers & zero CSP violations) | F-13 | 3 | AC-73 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts`, `e2e/tests/f13-csp.spec.ts`, `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt`, `v3.0-final-run.txt` | **PASS** (`14a6fac` / `v3.0-rc1` `c726514`: `HARD-001` 6/6, `HARD-002` 2/2 × 3 browsers = 6/6, prod J8 & `UAT-08` PASS, 0 CSP violations) |
| NFR-10 (login throttling `429 RATE_LIMITED`) | F-13 | 3 | AC-75 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts`, `client/src/test/f13-loginThrottle.test.tsx`, `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt`, `v3.0-final-run.txt` | **PASS** (`14a6fac` / `v3.0-rc1` `c726514`: `HARD-004/005` 7/7 incl. 10× email & 25× IP bursts, `HARD-006` 3/3, prod `J8.throttle` & `UAT-08` PASS) |
| NFR-11 (WCAG 2.1 AA automated axe scan) | F-13 | 3 | AC-76 | HARD-007 | `e2e/tests/f13-a11y.spec.ts`, `docs/sprints/sprint-3/evidence/v3.0-final-run.txt` | **PASS** (`14a6fac` / `v3.0-rc1` `c726514`: 9/9 screens × `360x800` & `1280x800` across Chromium, Firefox, WebKit = 27/27 tests / 54 viewport scans; **0 serious / 0 critical**) |
| NFR-12 (full E2E on Chromium, Firefox, WebKit) | F-13 | 3 | AC-77 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`), `docs/sprints/sprint-3/evidence/v3.0-final-run.txt` | **PASS** (`14a6fac` / `v3.0-rc1` `c726514`: Chromium 38/38, Firefox 38/38, WebKit 38/38 — **114/114 passed, 0 flaky, 0 skipped**) |
| NFR-13 (JSON access logs, ≥ 7-day backups, ≤ 10 min rollback, prod ops) | F-13 | 3 | AC-74, AC-80, AC-81 | HARD-003, HARD-011, HARD-012 | `server/tests/f13-access-log.test.ts`, `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt`, `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt` | **PASS** — `AC-74` (`HARD-003` 4/4 on `14a6fac`), `AC-81` (7-day backups, `8.7 s` rollback, restore rehearsal) and `AC-80` (`v3.0` deploy, `docs/sprints/sprint-3/evidence/v3.0-postdeploy.txt`) |

### 1.4 NFR Target vs. Measured Result Summary (`NFR-01`–`NFR-13`)

Every figure below is taken verbatim from the committed evidence files (for `NFR-04`, all 7 `PERF-*` rows report the combined final RC `14a6fac` measurements in `v3.0-final-run.txt`).

| NFR ID | Measurable Target / Pass Condition | Actual Measured / Observed Result | Evidence Source | Status |
|---|---|---|---|---|
| **NFR-01** | Salted adaptive password hashes; zero credentials, hashes, session cookies, or CSRF tokens returned or logged | `bcrypt` salted hashing + dummy compare; `auth.test.ts` (18/18), `seed.test.ts` (7/7), `config.test.ts` (9/9), `f13-access-log.test.ts` (`HARD-003` 4/4: 0 leaked secrets across `200`/`201`/`204`/`401`/`404`) on `14a6fac` | `v3.0-final-run.txt` | **PASS** |
| **NFR-02** | Server-side RBAC, ownership (`404` cross-customer, `403` unassigned operator), and CSRF on all cookie-authenticated mutations | Full Sprint 1–3 auth/RBAC/CSRF suites green across 27 server files (`397/397`), `authorization.spec.ts` (3/3 × 3 browsers) on `14a6fac`; live `v3.0-rc1` post-deploy (`J5.1–J5.2`, `J6.2–J6.3`, `J7.6`, `J7.10`) and FeedbackLoop `UAT-05`/`06`/`F11-02`/`F12-04` | `v3.0-final-run.txt`, `v3.0-rc1-postdeploy.txt`, `final-uat.md` | **PASS** |
| **NFR-03** | Zero duplicate queue numbers, duplicate active entries, overbooked slots, double-claims, or deadlocks under concurrent load | `CONCURRENCY-001`–`005`, `CANCEL-014`/`020` (15/10 rounds), `NOSHOW-012`–`014`/`022` (10 rounds each), `COUNTER-010`/`011` (15 rounds each), `PRIO-010`/`011` (15 rounds each), `APPT-009`/`010`/`017` (15 rounds each), `HARD-004`/`005` bursts (10× email, 25× IP) on `14a6fac`: **0 duplicates, 0 overbookings, 0 deadlocks** | `v3.0-final-run.txt` | **PASS** *(see §6 on `NOSHOW-014`/`022`)* |
| **NFR-04** (`PERF-001`) | Local seeded 1,000-entry dataset, 100 req/op: read p95 ≤ `500 ms`, mutation p95 ≤ `1,000 ms` | **`14a6fac` (11/11 PASS) — Reads p95:** `me` `2.9 ms`, `queues` `3.8 ms`, `me/entries` `3.8 ms`, `operator/queues` `4.8 ms`, `aheadCount` `6.2 ms`, `operator/entries` **`42.4 ms`** (≤ `500 ms`). **Mutations p95:** `start` `9.2 ms`, `complete` `9.3 ms`, `call-next` `9.9 ms`, `join` `11.4 ms`, `login` **`76.7 ms`** (≤ `1,000 ms`) | `v3.0-final-run.txt` (Sprint 1 baseline: `perf-001.txt`) | **PASS (local)** |
| **NFR-04** (`PERF-S2-001` F-07) | Read p95 ≤ `500 ms`, mutation p95 ≤ `1,000 ms` (1,000 entries, 100 req/op) | **`14a6fac` (5/5 PASS):** `cancel` `9.0 ms`, `rejoin` `11.8 ms`, `call-next` `13.2 ms`; `operator/entries` `30.9 ms`, `detail` `5.3 ms` | `v3.0-final-run.txt` (`perf-s2-001.txt`) | **PASS (local)** |
| **NFR-04** (`PERF-S2-002` F-08) | Read p95 ≤ `500 ms`, mutation p95 ≤ `1,000 ms` (1,000 entries, 100 req/op) | **`14a6fac` (4/4 PASS):** `no-show` `9.2 ms`, `recover` `12.7 ms`; `operator/entries` `31.8 ms`, `detail` `5.5 ms` | `v3.0-final-run.txt` (`perf-s2-002.txt`) | **PASS (local)** |
| **NFR-04** (`PERF-S2-003` F-09) | Read p95 ≤ `500 ms`, mutation p95 ≤ `1,000 ms` (1,000 entries, 100 req/op) | **`14a6fac` (5/5 PASS):** `counters` `6.4 ms`, `toggle` `8.1 ms`, `counter call-next` `11.0 ms`, `operator/entries` `33.6 ms`, `detail` `4.3 ms` | `v3.0-final-run.txt` (`perf-s2-003.txt`) | **PASS (local)** |
| **NFR-04** (`PERF-S2-004` F-10) | Read p95 ≤ `500 ms`, mutation p95 ≤ `1,000 ms` (1,000 entries, 100 req/op) | **`14a6fac` (4/4 PASS):** `PATCH priority` `10.5 ms`, `counter call-next` `9.9 ms`, `operator/entries` `39.5 ms`, `aheadCount` `5.3 ms` | `v3.0-final-run.txt` (`perf-s2-004.txt`) | **PASS (local)** |
| **NFR-04** (`PERF-S3-001` F-11) | Analytics 31-day read p95 ≤ `500 ms` (1,000 entries, 100 req) | **`14a6fac` (1/1 PASS):** `GET /api/operator/queues/:id/analytics` (31 days): p50 `18.8 ms`, **p95 `20.4 ms`**, max `21.7 ms` (≤ `500 ms`) | `v3.0-final-run.txt` (`perf-s3-001.txt`: `22.0 ms`) | **PASS (local)** |
| **NFR-04** (`PERF-S3-002` F-12) | 1,000 appointments: list p95 ≤ `500 ms`; book, cancel, check-in p95 ≤ `1,000 ms` | **`14a6fac` (6/6 PASS) — Reads p95:** `queues/:id/slots` `11.8 ms`, `me/appointments` `14.4 ms`, `operator/queues/:id/appointments` **`62.8 ms`** (≤ `500 ms`). **Mutations p95:** `cancel` `11.4 ms`, `book` `14.3 ms`, `check-in` **`15.6 ms`** (≤ `1,000 ms`). *(Standalone `a140180` in `perf-s3-002.txt`: worst read `69.5 ms`, worst mutation `18.9 ms`, PASS)* | `v3.0-final-run.txt`, `docs/sprints/sprint-3/evidence/perf-s3-002.txt` | **PASS (local)** |
| **NFR-05** | Mutation responses follow durable DB commit and survive hard kills, redeploys, and restarts | `REL-001` SIGKILL API + PostgreSQL WAL recovery PASS; Check C-05 redeploy + restart PASS; `v3.0-rc1` J0 marker #19 persisted across `qms-00008-zft` → `qms-00009-tn7`; `UAT-07` entry #30 persisted across `qms-00009-tn7` → `qms-00010-s92` | `rel-001.txt`, `deployment.md` §12, `v3.0-rc1-postdeploy.txt`, `final-uat.md` | **PASS** |
| **NFR-06** | Zero page-level horizontal overflow at `360 px` and `1280 px` for core customer & operator flows | All Sprint 1–3 responsive E2E specs (`UI-001`, `CANCEL-019`, `NOSHOW-019`, `COUNTER-018`, `PRIO-018`, `ANALYTICS-012`, `APPT-019`) passed on Chromium, Firefox, and WebKit (`14a6fac`, 0 overflow, 0 flaky, 0 skipped) | `v3.0-final-run.txt` | **PASS** |
| **NFR-07** | Clean-checkout local setup reproduces working stack and idempotent seed without manual intervention | `seed.test.ts` & `COUNTER-013` PASS on `14a6fac`; clean checkout of `v3.0` (`88f6ff5`) on 2026-12-09 following the README: migrate 8/8, seed twice, `397/397` server, `177/177` client, build, dev server health ok, seeded login `200` | `v3.0-clean-checkout.txt`, `clean-checkout-rehearsal.txt`, `v3.0-final-run.txt` | **PASS** |
| **NFR-08** | Role workflows complete end-to-end with zero cross-customer or unassigned-operator leakage | All role E2E specs passed across 3 browsers on `14a6fac` (`114/114`, 0 flaky, 0 skipped); live `v3.0-rc1` post-deploy (`24/24` + `14/14`) and FeedbackLoop UAT (`16/16` PASS) | `v3.0-final-run.txt`, `v3.0-rc1-postdeploy.txt`, `final-uat.md` | **PASS** |
| **NFR-09** | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, prod HSTS on every response; no `X-Powered-By`; 0 CSP violations | `HARD-001` `6/6` (dev/test & prod HSTS); `HARD-002` `2/2` × 3 browsers = `6/6` (0 violations) on `14a6fac`; live prod J8 (`/`, `/api/health`: `csp=true`, `hsts=max-age=15552000; includeSubDomains`, `xpb=null`) + Playwright prod browser check + `UAT-08` | `v3.0-final-run.txt`, `v3.0-rc1-postdeploy.txt`, `final-uat.md` | **PASS** |
| **NFR-10** | 6th failed email attempt or 21st failed IP attempt in 15 min → `429 RATE_LIMITED` + `Retry-After`; unknown-email parity; survives restart | `HARD-004`/`005` `7/7` (sequential, window expiry, unknown-email parity, 21st IP, fresh `createApp()` restart, 10× email & 25× IP concurrent bursts); `HARD-006` `3/3` client on `14a6fac`; live prod `J8.throttle` (`401`×5 then `429`, `retry-after=900`) + `UAT-08` | `v3.0-final-run.txt`, `v3.0-rc1-postdeploy.txt`, `final-uat.md` | **PASS** |
| **NFR-11** | Zero `serious` or `critical` WCAG 2.1 AA axe-core violations across core screens at `360 px` and `1280 px` | `HARD-007` (`f13-a11y.spec.ts`) on `14a6fac`: **9/9 screens × 2 viewports × 3 browsers = 27/27 tests (54 scans)**, **0 serious / 0 critical** violations | `v3.0-final-run.txt` | **PASS** |
| **NFR-12** | Full Playwright E2E passes on Chromium, Firefox, and WebKit with 0 skipped tests | `HARD-008` / `HARD-009` on `14a6fac`: Chromium **38/38**, Firefox **38/38**, WebKit **38/38** = **114/114 passed, 0 flaky, 0 skipped** | `v3.0-final-run.txt` | **PASS** |
| **NFR-13** | BR-33 JSON access logs; Cloud SQL backups ≥ 7 days; timed rollback ≤ 10 min; current ops runbook & final deploy verification | `HARD-003` **4/4 PASS** on `14a6fac`; Cloud SQL `qms-pg` `enabled: true`, daily `03:00` UTC, **`retainedBackups: 7`**; rollback **`8.7 s`** (≤ `10 min`), roll forward **`7.3 s`**, restore rehearsal matching row counts; `v3.0` deploy (`88f6ff5`, `qms-00011-v88`): migrations 8/8 up to date, revision / digest / tag / commit match, `24/24` + `14/14` + `10/10` post-deploy checks PASS | `v3.0-final-run.txt`, `ops-rehearsal-2026-12-04.txt`, `v3.0-postdeploy.txt` | **PASS** |

**NFR Totals (2026-12-10, `v3.0`):** **13 / 13 PASS** (`NFR-04` measured locally across all 7 `PERF-*` scripts / 36 operations on `14a6fac`; production load latency is not measured, see §6).

---

## 2. Sprint 2 Traceability (`F-07`–`F-10`, Released in `v2.0` `096ab1f`, Carried through `v2.1-rc1` into `v3.0-rc1` `c726514`)

### 2.1 F-07 Customer Cancellation (`FR-14`, `BR-13`–`BR-14`, `AC-17`–`AC-24`)

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-14 | F-07 | 2 | AC-17–AC-24 | CANCEL-001–CANCEL-020 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | **PASS** (`61e9daf` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; J2 PASS) |
| BR-13 | F-07 | 2 | AC-18–AC-20 | CANCEL-001, CANCEL-003–CANCEL-009 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts` | **PASS** (`61e9daf` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-14 | F-07 | 2 | AC-17, AC-22, AC-23 | CANCEL-002, CANCEL-012–CANCEL-015, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | **PASS** (`61e9daf` → `v2.0` → `v3.0-rc1` `c726514`) |
| NFR-04 (F-07) | F-07 | 2 | NFR-04 (AC-17, AC-21, AC-22) | PERF-S2-001 | `server/tests/nfr/perf-s2-001-cancel.ts` | **PASS (local)** (cancel p95 `16.4 ms`, worst read `47.0 ms`; `perf-s2-001.txt`) |
| Regression (Sprint 1) | F-06 | 2 | AC-01–AC-16 | REG-S2-001 | Existing Sprint 1 server/client/E2E suites | **PASS** (`61e9daf` → `v3.0-rc1` `c726514`) |

### 2.2 F-08 No-Show Handling and Recovery (`FR-15`–`FR-16`, `BR-15`–`BR-17`, `AC-25`–`AC-34`, `AC-45`)

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-15 | F-08 | 2 | AC-25–AC-27, AC-31–AC-33 | NOSHOW-001–004, NOSHOW-011–012, NOSHOW-015, NOSHOW-017, NOSHOW-019–020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **PASS** (`37fd6c0` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; J3 PASS) |
| FR-16 | F-08 | 2 | AC-27–AC-30, AC-32–AC-33, AC-45 | NOSHOW-001, NOSHOW-005–010, NOSHOW-013–015, NOSHOW-017, NOSHOW-019, NOSHOW-021–023 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **PASS** (`37fd6c0` & `4c6c7a7` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; J3 PASS) |
| BR-15 | F-08 | 2 | AC-25–AC-27 | NOSHOW-001–004, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **PASS** (`37fd6c0` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-16 (rev. 4.5 + BR-06) | F-08, Lab 7 | 2 | AC-27–AC-30, AC-45 | NOSHOW-001, NOSHOW-005–009, NOSHOW-021–023 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | **PASS** (`37fd6c0` & `4c6c7a7` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-17 | F-08 | 2 | AC-25, AC-28–AC-29, AC-31, AC-34 | NOSHOW-002, NOSHOW-006–008, NOSHOW-011, NOSHOW-016, NOSHOW-018 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **PASS** (`37fd6c0` → `v2.0` → `v3.0-rc1` `c726514`) |
| NFR-04 (F-08) | F-08 | 2 | NFR-04 (AC-25, AC-28, AC-31) | PERF-S2-002 | `server/tests/nfr/perf-s2-002-no-show.ts` | **PASS (local)** (no-show p95 `30.4 ms`, recover `41.7 ms`, list `117.4 ms`; `perf-s2-002.txt`) |
| Regression (Sprint 1 + F-07) | F-06 | 2 | AC-01–AC-24 | REG-S2-002 | Existing Sprint 1 & F-07 suites | **PASS** (`37fd6c0` → `v3.0-rc1` `c726514`) |

### 2.3 F-09 Multi-Counter Support (`FR-17`–`FR-19`, `BR-18`–`BR-20`, `AC-35`–`AC-44`)

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-17 | F-09 | 2 | AC-35–AC-37, AC-42 | COUNTER-001–005, COUNTER-014, COUNTER-016, COUNTER-018–019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **PASS** (`bae2d3d` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; J4 & `UAT-01` PASS) |
| FR-18 | F-09 | 2 | AC-37–AC-42 | COUNTER-001, COUNTER-005–012, COUNTER-014, COUNTER-016–019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **PASS** (`bae2d3d` → `v2.0` → `v3.0-rc1` `c726514`; J4 & `UAT-04` PASS) |
| FR-19 | F-09 | 2 | AC-38, AC-42–AC-44 | COUNTER-006, COUNTER-014–019 | `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **PASS** (`bae2d3d` → `v2.0` → `v3.0-rc1` `c726514`; J4.2 & `UAT-01` PASS) |
| BR-18 | F-09 | 2 | AC-35–AC-37 | COUNTER-001–005, COUNTER-013 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | **PASS** (`bae2d3d` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-19 (rev. 4.1 / 5.0) | F-09 | 2 | AC-38–AC-40 | COUNTER-001, COUNTER-006–011 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | **PASS** (`bae2d3d` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-20 (rev. 4.3 composite FK) | F-09 | 2 | AC-38, AC-41 | COUNTER-006, COUNTER-009, COUNTER-012–013 | `server/tests/f09-multi-counter.test.ts` | **PASS** (`bae2d3d` → `v2.0` → `v3.0-rc1` `c726514`) |
| NFR-04 (F-09) | F-09 | 2 | AC-44 (NFR-04) | PERF-S2-003 | `server/tests/nfr/perf-s2-003-multi-counter.ts` | **PASS (local)** (counters `12.9 ms`, toggle `25.3 ms`, call-next `94.6 ms`, list `103.9 ms`, detail `24.5 ms`; `perf-s2-003.txt`) |
| Regression (Sprint 1 + F-07 + F-08) | F-06 | 2 | AC-01–AC-34, AC-44 | REG-S2-003, COUNTER-019 | Existing server/client/E2E suites + `e2e/tests/f09-multi-counter.spec.ts` | **PASS** (`bae2d3d` → `v3.0-rc1` `c726514`) |

### 2.4 F-10 Priority Queue Policy (`FR-20`–`FR-22`, `BR-01` rev. 5.0, `BR-21`–`BR-23`, `AC-46`–`AC-55`)

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-20 | F-10 | 2 | AC-46, AC-48–AC-50 | PRIO-001–002, PRIO-005–009, PRIO-014, PRIO-016–017 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | **PASS** (`a286f9b` → `v2.0` → `v2.1-rc1` → `v3.0-rc1` `c726514`; J5 PASS) |
| FR-21 | F-10 | 2 | AC-47, AC-51–AC-53 | PRIO-001, PRIO-003–004, PRIO-010–013, PRIO-016–017, PERF-S2-004 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts`, `server/tests/nfr/perf-s2-004-priority.ts` | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`; J5.4–J5.7 PASS) |
| FR-22 | F-10 | 2 | AC-46, AC-54–AC-55 | PRIO-002, PRIO-014–018 | `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`) |
| BR-21 (rev. 5.1 / rev. 6.0 note) | F-04, F-10, F-12 | 2 → 3 | AC-46, AC-50, AC-69 | PRIO-002, PRIO-008–009, APPT-012, APPT-014 | `server/tests/f10-priority-queue.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`; J5.1–J5.2 PASS) |
| BR-22 (rev. 5.1) | F-10 | 2 | AC-48–AC-50 | PRIO-001, PRIO-005–008 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts` | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`; J5.3, J5.6 PASS) |
| BR-23 (rev. 5.1) | F-07–F-10 | 2 | AC-46–AC-47, AC-51–AC-53 | PRIO-002–004, PRIO-010–013 | `server/tests/f10-priority-queue.test.ts` | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`) |
| NFR-04 (F-10) | F-10 | 2 | AC-53 (NFR-04) | PERF-S2-004 | `server/tests/nfr/perf-s2-004-priority.ts` | **PASS (local)** (priority `35.2 ms`, call-next `60.4 ms`, list `136.2 ms`, aheadCount `25.7 ms`; `perf-s2-004.txt`) |
| Regression (Sprint 1 + Lab 7 + F-07–F-09) | F-06 | 2 | AC-01–AC-45, AC-55 | REG-S2-004 | All existing server/client/E2E suites | **PASS** (`a286f9b` → `v2.0` → `v3.0-rc1` `c726514`) |

---

## 3. Sprint 3 Traceability (`F-11`, `F-12`, and `F-13` Released in `v3.0` `88f6ff5`)

### 3.1 F-11 Operational Analytics (`FR-23`–`FR-24`, `BR-24`–`BR-26`, `AC-56`–`AC-62`) — Accepted in `v2.1-rc1` & `v3.0-rc1`

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-23 | F-11 | 3 | AC-56–AC-61 | ANALYTICS-001–ANALYTICS-009, PERF-S3-001 | `server/tests/f11-analytics-rule.test.ts` (10), `server/tests/f11-analytics.test.ts` (8), `server/tests/nfr/perf-s3-001-analytics.ts` | **PASS** (`e2ea189` → `v2.1-rc1` → `v3.0-rc1` → `14a6fac`; J6.1–J6.4 & `UAT-F11-01`–`04` PASS) |
| FR-24 | F-11 | 3 | AC-62 | ANALYTICS-010–ANALYTICS-012, REG-S3-001 | `client/src/test/f11-analytics.test.tsx` (10), `e2e/tests/f11-analytics.spec.ts` (1 × 3 browsers) | **PASS** (`e2ea189` → `v2.1-rc1` → `v3.0-rc1` → `14a6fac`; 3 browsers + axe PASS) |
| BR-24 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-002–ANALYTICS-004, ANALYTICS-009 | `server/tests/f11-analytics.test.ts` | **PASS** (`e2ea189` → `14a6fac`) |
| BR-25 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-001, ANALYTICS-002, ANALYTICS-004 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | **PASS** (`e2ea189` → `14a6fac`) |
| BR-26 | F-11 | 3 | AC-58–AC-60 | ANALYTICS-001, ANALYTICS-005–ANALYTICS-008 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | **PASS** (`e2ea189` → `14a6fac`; J6.2–J6.4 PASS) |
| NFR-04 (F-11) | F-11 | 3 | AC-61 | PERF-S3-001 | `server/tests/nfr/perf-s3-001-analytics.ts` | **PASS (local)** (`14a6fac` p95 `20.4 ms` ≤ `500 ms` in `v3.0-final-run.txt`; `e2ea189` `22.0 ms` in `perf-s3-001.txt`) |

### 3.2 F-12 Advance Appointment Booking (`FR-25`–`FR-30`, `BR-27`–`BR-32`, `AC-63`–`AC-72`) — Implemented, Verified (incl. `PERF-S3-002`), and Deployed on `v3.0-rc1`

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-25, BR-27 | F-12 | 3 | AC-63, AC-64 | APPT-002–APPT-005 | `server/tests/f12-appointment-booking.test.ts` (57 tests total) | **PASS** (`52dcfb0` → PR #88 → `v3.0-rc1` → `14a6fac`; J7.1, J7.8–J7.10 & `UAT-F12-01`, `UAT-F12-04` PASS) |
| FR-26, BR-28 | F-12 | 3 | AC-65 | APPT-006 | `server/tests/f12-appointment-booking.test.ts` | **PASS** (`52dcfb0` → PR #88 → `v3.0-rc1` → `14a6fac`; J7.2 PASS) |
| FR-27, BR-28, BR-29 (rev. 6.2) | F-12 | 3 | AC-66, AC-67, AC-71 | APPT-001, APPT-007–APPT-010, APPT-020 | `server/tests/f12-appointment-rule.test.ts` (25), `server/tests/f12-appointment-booking.test.ts` (incl. 15-round concurrency) | **PASS** (`52dcfb0` → PR #88 → `v3.0-rc1` → `14a6fac`; J7.3–J7.4 & `UAT-F12-01`–`02` PASS) |
| FR-28, BR-30, BR-32 | F-12 | 3 | AC-68, AC-70 | APPT-001, APPT-011, APPT-015 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **PASS** (`52dcfb0` → PR #88 → `v3.0-rc1` → `14a6fac`; J7.6–J7.7 & `UAT-F12-03` PASS) |
| FR-29, BR-31, BR-21 (rev. 6.0 note) | F-10, F-12 | 3 | AC-69, AC-71 | APPT-012–APPT-014, APPT-016, APPT-017 | `server/tests/f12-appointment-booking.test.ts` (incl. 15-round check-in vs. join) | **PASS** (`52dcfb0` → PR #88 → `v3.0-rc1` → `14a6fac`; J7.5 PASS) |
| FR-30 | F-12 | 3 | AC-72 | APPT-018, APPT-019, HARD-007 | `client/src/test/f12-booking.test.tsx` (23), `e2e/tests/f12-booking.spec.ts` (1 × 3 browsers), `e2e/tests/f13-a11y.spec.ts` | **PASS** (`f97520c` → PR #89 → `v3.0-rc1` → `14a6fac`; 3 browsers + axe 0 serious/critical PASS) |
| NFR-04 (F-12) | F-12 | 3 | NFR-04 | PERF-S3-002 | `server/tests/nfr/perf-s3-002-appointments.ts` (`v3.0-final-run.txt`, `perf-s3-002.txt`) | **PASS (local)** (`a140180` / PR #100 → `14a6fac` PR #101: 6/6 ops PASS; worst read p95 `62.8 ms` ≤ `500 ms`, worst mutation p95 `15.6 ms` ≤ `1,000 ms`) |

### 3.3 F-13 Product Hardening & Launch Readiness (`FR-31`–`FR-32`, `BR-33`, `NFR-09`–`NFR-13`, `AC-73`–`AC-82`) — Verified, Released in `v3.0`

| Requirement | Feature | Sprint | AC / NFR | Test ID(s) | Actual Test File(s) / Evidence | Result & Version |
|---|---|---|---|---|---|---|
| NFR-09 | F-13 | 3 | AC-73 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts` (6), `e2e/tests/f13-csp.spec.ts` (2 × 3 browsers), `v3.0-rc1-postdeploy.txt`, `v3.0-final-run.txt` | **PASS** (`14a6fac` / `v3.0-rc1` `c726514`; prod J8 & `UAT-08` PASS) |
| NFR-13, BR-33 (logs) | F-13 | 3 | AC-74 | HARD-003 | `server/tests/f13-access-log.test.ts` (4/4; full server 397/397), `v3.0-final-run.txt` | **PASS** (`f4b0056` → `v3.0-rc1` → `14a6fac` PR #101) |
| FR-31, NFR-10, BR-33 (throttle) | F-13 | 3 | AC-75 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts` (7/7), `client/src/test/f13-loginThrottle.test.tsx` (3/3), `v3.0-rc1-postdeploy.txt`, `v3.0-final-run.txt` | **PASS** (`17ecde9` → `v3.0-rc1` → `14a6fac`; prod `J8.throttle` & `UAT-08` PASS) |
| NFR-11 | F-13 | 3 | AC-76 | HARD-007 | `e2e/tests/f13-a11y.spec.ts` (9 screens × 360/1280 px × 3 browsers = 27/27), `v3.0-final-run.txt` | **PASS** (`f4b0056` → `v3.0-rc1` → `14a6fac`; 0 serious / 0 critical) |
| NFR-12 | F-13 | 3 | AC-77 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`), `v3.0-final-run.txt` | **PASS** (`14a6fac` PR #101: Chromium 38/38, Firefox 38/38, WebKit 38/38 — 114/114, 0 flaky, 0 skipped) |
| FR-32, NFR-04 (final RC regression & all `PERF-*`) | F-13 | 3 | AC-78 | HARD-009 | `docs/sprints/sprint-3/evidence/v3.0-final-run.txt`, `docs/sprints/sprint-3/tests.md` §5.9 (PR #101 `849efd5`) | **PASS** on final RC code commit `14a6fac`: build PASS, 397/397 server, 177/177 client, 114/114 3-browser E2E (0 flaky, 0 skipped), 7/7 `PERF-*` (36/36 ops PASS). Subsequent commits before `v3.0` tag are docs-only; release record verifies `main` code tree matches `14a6fac`. |
| FR-32 (UAT & defects) | F-13 | 3 | AC-79 | HARD-010 | `docs/sprints/sprint-3/final-uat.md` (Issue #84, PR #94/#97) | **PASS** (`v3.0-rc1` `c726514`, `qms-00009-tn7` / `qms-00010-s92`: FeedbackLoop 16/16 PASS, **ACCEPTED**, `#66` & `UATF-02` closed, zero open Major/Critical) |
| FR-32, NFR-05, NFR-13 (final `v3.0` deploy & check) | F-13 | 3 | AC-80 | HARD-011 | `docs/sprints/sprint-3/evidence/v3.0-postdeploy.txt` | **PASS** — `v3.0` (`88f6ff5`, `qms-00011-v88`): migrations 8/8 up to date, revision / digest / tag / health version match, journeys 24/24 + 14/14 + F-12 book → check in → call 10/10, persistence of rc1 marker #19 and UAT-07 entry #30 |
| FR-32, NFR-13 (backups & rollback) | F-13 | 3 | AC-81 | HARD-012 (AC-81 part) | `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt`, `docs/labs/lab-05/deployment.md` §14 (Issue #80, PR #90/#91) | **PASS** / tested (2026-12-04 on `7db98f2` / `qms-00008-zft`: 7-day backups on, rollback `8.7 s` ≤ `10 min`, roll forward `7.3 s`, restore rehearsal matched) |
| FR-32, NFR-07 (final docs & clean checkout) | F-13 | 3 | AC-82 | HARD-012 (AC-82 part) | `README.md`, `docs/labs/lab-05/deployment.md`, `docs/sprints/sprint-3/evidence/v3.0-clean-checkout.txt` | **PASS** — clean checkout of `v3.0` (`88f6ff5`) with the README steps: 397 server, 177 client, build, health ok |

---

## 4. Master Per-Acceptance-Criterion Status Matrix (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`)

Audit verified: **zero duplicate AC rows** across `AC-01`–`AC-82` (including `AC-51`–`AC-55`) and `CR51-AC1`–`CR51-AC4`, and **zero unexplained `planned` cells**.

| AC | Feature | Sprint | Test ID(s) | Actual Test File(s) / Evidence | Implemented? | Executed? | Result | Release / Version |
|---|---|---|---|---|---|---|---|---|
| AC-01 | F-02 | 1 | AUTH-001–003 | `server/tests/auth.test.ts`, `client/src/test/auth.test.tsx` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-02 | F-02 | 1 | AUTH-004 | `server/tests/auth.test.ts`, `client/src/test/auth.test.tsx` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-03 | F-02 | 1 | AUTH-005, RBAC-001–003 | `server/tests/auth.test.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/authorization.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-04 | F-02, F-05 | 1 | RBAC-004, QUEUE-007 | `server/tests/rbac-middleware.test.ts`, `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-05 | F-02, F-05 | 1 | RBAC-001–004 | `server/tests/integration-sprint1.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-06 | F-03 | 1 | QUEUE-001 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-07 | F-04 | 1 | QUEUE-002–004, QUEUE-008 | `server/tests/queue-registration.test.ts`, `server/tests/foundation.test.ts`, `e2e/tests/customer-flow.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-08 | F-03, F-04 | 1 | QUEUE-002, QUEUE-005, NUMBER-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-09 | F-03 | 1 | NUMBER-001–002, CONCURRENCY-001 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-10 | F-04 | 1 | QUEUE-006, RBAC-005 | `server/tests/queue-registration.test.ts`, `client/src/test/entryDetail.test.tsx`, `e2e/tests/authorization.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-11 | F-05 | 1 | QUEUE-007, FLOW-001 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-12 | F-05 | 1 | FLOW-001–002, CONCURRENCY-003 | `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-13 | F-05 | 1 | FLOW-003 | `server/tests/operator-workflow.test.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-14 | F-05 | 1 | FLOW-004–005 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-15 | F-05 | 1 | FLOW-006–007 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-16 | F-03–F-05 | 1 | API-001, QUEUE-003–004, FLOW-005, FLOW-007, CONCURRENCY-004 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts` | Yes | Yes | **PASS** | `e304cd9` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| CR51-AC1 | F-04 | Lab 7 | QUEUE-008, CONCURRENCY-005 | `server/tests/queue-registration.test.ts` | Yes | Yes | **PASS** | `1f34952` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| CR51-AC2 | F-04 | Lab 7 | QUEUE-009, CONCURRENCY-005, UI-002 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx` | Yes | Yes | **PASS** | `1f34952` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| CR51-AC3 | F-04 | Lab 7 | QUEUE-010 | `server/tests/queue-registration.test.ts` | Yes | Yes | **PASS** | `1f34952` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| CR51-AC4 | F-04 | Lab 7 | QUEUE-011 | `server/tests/queue-registration.test.ts` | Yes | Yes | **PASS** | `1f34952` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-17 | F-07 | 2 | CANCEL-002, CANCEL-015, CANCEL-017 | `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-18 | F-07 | 2 | CANCEL-001, CANCEL-003, CANCEL-018 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-19 | F-07 | 2 | CANCEL-004–CANCEL-008 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-20 | F-07 | 2 | CANCEL-009 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-21 | F-07 | 2 | CANCEL-010, CANCEL-011, CANCEL-017 | `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-22 | F-07 | 2 | CANCEL-012, CANCEL-013 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-23 | F-07 | 2 | CANCEL-014, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-24 | F-07 | 2 | CANCEL-016–CANCEL-019 | `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-25 | F-08 | 2 | NOSHOW-002, NOSHOW-017 | `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-26 | F-08 | 2 | NOSHOW-001, NOSHOW-003, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-27 | F-08 | 2 | NOSHOW-004, NOSHOW-005 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-28 | F-08 | 2 | NOSHOW-006, NOSHOW-017 | `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-29 | F-08 | 2 | NOSHOW-001, NOSHOW-007–008, NOSHOW-017 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-30 | F-08 | 2 | NOSHOW-009, NOSHOW-010 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-31 | F-08 | 2 | NOSHOW-011 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-32 | F-08 | 2 | NOSHOW-012–NOSHOW-014 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | **PASS** *(see §6 note on NOSHOW-014)* | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-33 | F-08 | 2 | NOSHOW-015, NOSHOW-017, NOSHOW-019 | `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-34 | F-08 | 2 | NOSHOW-016, NOSHOW-018 | `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-35 | F-09 | 2 | COUNTER-002, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-36 | F-09 | 2 | COUNTER-003, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-37 | F-09 | 2 | COUNTER-001, COUNTER-004, COUNTER-005 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-38 | F-09 | 2 | COUNTER-006, COUNTER-008, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-39 | F-09 | 2 | COUNTER-001, COUNTER-007–009, COUNTER-016–017, COUNTER-019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-40 | F-09 | 2 | COUNTER-010, COUNTER-011 | `server/tests/f09-multi-counter.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-41 | F-09 | 2 | COUNTER-012, COUNTER-013, COUNTER-017 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-42 | F-09 | 2 | COUNTER-014, COUNTER-016–019 | `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-43 | F-09 | 2 | COUNTER-015–COUNTER-019 | `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-44 | F-09 | 2 | COUNTER-013, COUNTER-019, PERF-S2-003, REG-S2-003 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts`, `server/tests/nfr/perf-s2-003-multi-counter.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-45 | F-08 (BR-06) | 2 | NOSHOW-021–NOSHOW-023 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-46 | F-10 | 2 | PRIO-002, PRIO-009, PRIO-016 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-47 | F-10 | 2 | PRIO-001, PRIO-003–004, PRIO-016 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-48 | F-10 | 2 | PRIO-005, PRIO-016 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-49 | F-10 | 2 | PRIO-001, PRIO-006–007, PRIO-017 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-50 | F-10 | 2 | PRIO-007–PRIO-009 | `server/tests/f10-priority-queue.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-51 | F-10 | 2 | PRIO-010, PRIO-011 | `server/tests/f10-priority-queue.test.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-52 | F-10 | 2 | PRIO-012, PRIO-017 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-53 | F-10 | 2 | PRIO-013, PERF-S2-004 | `server/tests/f10-priority-queue.test.ts`, `server/tests/nfr/perf-s2-004-priority.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-54 | F-10 | 2 | PRIO-014, PRIO-016–018 | `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-55 | F-10 | 2 | PRIO-015–016, PRIO-018, REG-S2-004 | `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | **PASS** | `v2.0` → `v2.1-rc1` → `v3.0-rc1` (`c726514`) |
| AC-56 | F-11 | 3 | ANALYTICS-001–002, ANALYTICS-009 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) |
| AC-57 | F-11 | 3 | ANALYTICS-003–004, ANALYTICS-009 | `server/tests/f11-analytics.test.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) |
| AC-58 | F-11 | 3 | ANALYTICS-001, ANALYTICS-005 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) |
| AC-59 | F-11 | 3 | ANALYTICS-001, ANALYTICS-006 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) |
| AC-60 | F-11 | 3 | ANALYTICS-007, ANALYTICS-008 | `server/tests/f11-analytics.test.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) |
| AC-61 | F-11 | 3 | PERF-S3-001 | `server/tests/nfr/perf-s3-001-analytics.ts` | Yes | Yes | **PASS** (local p95 `20.4 ms` on `14a6fac`; `22.0 ms` baseline) | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`) → `14a6fac` |
| AC-62 | F-11 | 3 | ANALYTICS-010–012, REG-S3-001 | `client/src/test/f11-analytics.test.tsx`, `e2e/tests/f11-analytics.spec.ts` | Yes | Yes | **PASS** | `v2.1-rc1` (`7db98f2`) → `v3.0-rc1` (`c726514`; 3 browsers) |
| AC-63 | F-12 | 3 | APPT-002–APPT-004 | `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.1, `UAT-F12-01`, `UAT-F12-04`) |
| AC-64 | F-12 | 3 | APPT-005 | `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.8–J7.9) |
| AC-65 | F-12 | 3 | APPT-006 | `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.2) |
| AC-66 | F-12 | 3 | APPT-001, APPT-007–008, APPT-020 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.3–J7.4, `UAT-F12-01`–`02`) |
| AC-67 | F-12 | 3 | APPT-009–010, APPT-017, APPT-020 | `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; 15 rounds each, 0 deadlocks) |
| AC-68 | F-12 | 3 | APPT-001, APPT-011 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.6–J7.7, `UAT-F12-03`) |
| AC-69 | F-12 | 3 | APPT-001, APPT-012–014 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95; J7.5) |
| AC-70 | F-12 | 3 | APPT-001, APPT-015 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95) |
| AC-71 | F-12 | 3 | APPT-016, APPT-017 | `server/tests/f12-appointment-booking.test.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #88/#95) |
| AC-72 | F-12 | 3 | APPT-018, APPT-019, HARD-007 | `client/src/test/f12-booking.test.tsx` (23), `e2e/tests/f12-booking.spec.ts` (3 browsers), `e2e/tests/f13-a11y.spec.ts` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #89/#93/#95; 3 browsers + axe 0 serious/critical) |
| AC-73 | F-13 | 3 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts` (6/6), `e2e/tests/f13-csp.spec.ts` (2/2 × 3 browsers), `v3.0-rc1-postdeploy.txt` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #92/#93/#95; prod J8 & `UAT-08`) |
| AC-74 | F-13 | 3 | HARD-003 | `server/tests/f13-access-log.test.ts` (4/4; full server 397/397) | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #93/#95; `f13-quality-green-run.txt`) |
| AC-75 | F-13 | 3 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts` (7/7), `client/src/test/f13-loginThrottle.test.tsx` (3/3), `v3.0-rc1-postdeploy.txt` | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #92/#95; prod `J8.throttle` & `UAT-08`) |
| AC-76 | F-13 | 3 | HARD-007 | `e2e/tests/f13-a11y.spec.ts` (9/9 screens × 360/1280 px × 3 browsers = 27/27; 0 serious / 0 critical) | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #93/#95; `f13-quality-green-run.txt`) |
| AC-77 | F-13 | 3 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`: Chromium 38/38, Firefox 38/38, WebKit 38/38 — 114/114, 0 skipped) | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514` / `qms-00009-tn7`, PR #93/#95; `f13-quality-green-run.txt`) |
| AC-78 | F-13 | 3 | HARD-009 | `docs/sprints/sprint-3/evidence/v3.0-final-run.txt`, `docs/sprints/sprint-3/tests.md` §5.9 (all suites + 7/7 `PERF-*` incl. `PERF-S3-002`) | Yes | Yes | **PASS** | Final RC `14a6fac` (PR #101 `849efd5`): build PASS, 397/397 server, 177/177 client, 114/114 3-browser E2E (0 flaky, 0 skipped), 7/7 `PERF-*` (36/36 ops PASS); docs-only commits before `v3.0` tag |
| AC-79 | F-13 | 3 | HARD-010 | `docs/sprints/sprint-3/final-uat.md` (partner UAT, Issue #84, PR #94/#97) | Yes | Yes | **PASS** | `v3.0-rc1` (`c726514`, `qms-00009-tn7` / `qms-00010-s92`): FeedbackLoop 16/16 PASS, **ACCEPTED**, `#66` & `UATF-02` closed, zero open Major/Critical |
| AC-80 | F-13 | 3 | HARD-011 | `docs/sprints/sprint-3/evidence/v3.0-postdeploy.txt` | Yes | Yes | **PASS** | `v3.0` (`88f6ff5`, `qms-00011-v88`, run `48349443996`): migrations 8/8 up to date, digest `sha256:b289808a…`, tag `v3.0`, `/api/health` `88f6ff5`; 24/24 + 14/14 + 10/10 PASS |
| AC-81 | F-13 | 3 | HARD-012 | `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt`, `docs/labs/lab-05/deployment.md` §14 (Issue #80, PR #90/#91) | Yes | Yes | **PASS** | Tested 2026-12-04 on `7db98f2` / `qms-00008-zft`: 7-day backups on, rollback `8.7 s` (≤ 10 min), roll forward `7.3 s`, restore rehearsal matched, no data loss |
| AC-82 | F-13 | 3 | HARD-012 | `README.md`, `docs/labs/lab-05/deployment.md`, `docs/sprints/sprint-3/evidence/v3.0-clean-checkout.txt` | Yes | Yes | **PASS** | Clean checkout of `v3.0` (`88f6ff5`) on 2026-12-09: migrate 8/8, seed ×2, 397/397 server, 177/177 client, build, health ok |

*Rev. 2.2 (2026-12-02):* AC-63 to AC-71 (F-12 API) are now implemented and passed on branch commit `52dcfb0` (issue #78); they are not merged or released yet, so the totals below, which describe `v2.1-rc1`, are unchanged.

*Rev. 2.3 (2026-12-02):* AC-72 (F-12 UI) is also implemented and passed on branch commit `f97520c` (issue #79), with the same note: not merged or released, totals unchanged.

**Historical totals at `v2.1-rc1` (`7db98f2`, kept for record):** 66 of 86 acceptance criteria (`AC-01`–`AC-62` + `CR51-AC1`–`CR51-AC4`) implemented, executed, and passed; 20 acceptance criteria (`AC-63`–`AC-82`: F-12 and F-13) contract-only / not yet implemented.

**Totals at `v3.0` (`88f6ff5`, 2026-12-10):** **86 of 86 acceptance criteria** (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`) are **implemented, executed, and PASS**.

---

## 5. Feature Inventory Status Summary

| Feature ID | Title | Sprint | Status at `v3.0-rc1` / final RC `14a6fac` (2026-12-09) |
|---|---|---|---|
| F-01 | Foundation and persistence baseline | 1 | **Accepted & Deployed** (`sprint1-accepted` `e304cd9` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; 8 Prisma migrations applied, J0 & `UAT-07` PASS) |
| F-02 | Authentication and RBAC | 1 | **Accepted & Deployed** (`e304cd9` → `v3.0-rc1` `c726514`; hardened with F-13 login throttling & headers, `UAT-05`, `UAT-06`, `UAT-08` PASS) |
| F-03 | Queue catalog and number allocation | 1 | **Accepted & Deployed** (`e304cd9`, Lab 7 `1f34952` → `v3.0-rc1` `c726514`; `#66` closed & re-confirmed via `UAT-03`) |
| F-04 | Customer queue join and own-state retrieval | 1 (+ Lab 7) | **Accepted & Deployed** (`e304cd9`, Lab 7 `1f34952` → `v3.0-rc1` `c726514`; `UAT-01`–`03`, `UAT-05`, `UAT-07` PASS) |
| F-05 | Operator lifecycle management | 1 | **Accepted & Deployed** (`e304cd9` → `v3.0-rc1` `c726514`; J1.2–J1.4 & `UAT-01`, `UAT-04`, `UAT-06` PASS) |
| F-06 | Integration and regression verification | 1 | **Active across all releases** (`HARD-009` on `14a6fac`, PR #101 `849efd5`: build PASS, 397/397 server [27 files], 177/177 client [13 files], 114/114 3-browser E2E [0 flaky, 0 skipped], 7/7 `PERF-*` [36/36 ops PASS]) |
| F-07 | Customer cancellation and queue withdrawal | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; post-deploy J2 PASS) |
| F-08 | No-show handling and recovery (+ BR-06 AC-45) | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; post-deploy J3 PASS) |
| F-09 | Multi-counter support | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; post-deploy J4 & `UAT-01`, `UAT-04` PASS) |
| F-10 | Priority queue policy | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` → `v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; post-deploy J5 & `UAT-04` PASS) |
| F-11 | Operational analytics | 3 | **Accepted & Deployed** (`v2.1-rc1` `7db98f2` → `v3.0-rc1` `c726514`; post-deploy J6 & FeedbackLoop `UAT-F11-01`–`04` PASS) |
| F-12 | Advance appointment booking | 3 | **Implemented, Verified & Deployed on `v3.0-rc1`** (`c726514` / `qms-00009-tn7`, PR #88/#89/#95/#100/#101: `AC-63`–`AC-72` & `PERF-S3-002` [6/6 ops PASS on `14a6fac`] PASS, post-deploy J7.1–J7.10 PASS, FeedbackLoop `UAT-F12-01`–`04` PASS) |
| F-13 | Product hardening and launch readiness | 3 | **Released in `v3.0`** (`88f6ff5`, `qms-00011-v88`): `AC-73`–`AC-82` PASS (`HARD-009` on `14a6fac`, FeedbackLoop UAT `ACCEPTED`, `v3.0` post-deploy and clean checkout); Minor `QMS-F01` fixed and re-tested on `v3.0` |

---

## 6. Explicitly Uncovered, Incomplete, or Partial Verification Items and Coverage Gaps

**Deliverable 2 & pre-RC gaps closed on `v3.0-rc1` (`c726514`) and final RC `14a6fac`:** F-12 implementation (`AC-63`–`AC-72`, PR #88/#89) and `PERF-S3-002` (`6/6` ops PASS, PR #100), F-13 hardening (`AC-73`–`AC-79`, `AC-81`, PR #90–#97, #101), `HARD-009` final release-candidate full regression + all 7 `PERF-*` scripts on `14a6fac` (`v3.0-final-run.txt`), Firefox & WebKit full E2E (`114/114`, `0 flaky`, `0 skipped`), and Lab 6 open partner re-tests (`DEF-66` / `#66` closed by `@Worapol360` on 2026-11-28 & re-confirmed via `UAT-03`; `UATF-02` closed via `UAT-07` across `qms-00009-tn7` → `qms-00010-s92`).

**Current open items and known coverage gaps (as of 2026-12-10, `v3.0`):**

1. **`AC-80` (`HARD-011`) — closed:** PASS on the `v3.0` deploy (`docs/sprints/sprint-3/evidence/v3.0-postdeploy.txt`).
2. **`AC-82` (`HARD-012`) — closed:** PASS on a clean checkout of `v3.0` (`docs/sprints/sprint-3/evidence/v3.0-clean-checkout.txt`).
3. **`QMS-F01` (Minor) — closed:** fixed in PR #98; the `v3.0` bundle shows "Release v3.0" (`v3.0-postdeploy.txt` §3).
4. **Cloud Run / Cloud SQL Production Load Latency (`NFR-04`):** All 7 `PERF-*` scripts (`PERF-001`, `PERF-S2-001`–`004`, `PERF-S3-001`, `PERF-S3-002`; 36/36 ops PASS on `14a6fac`) ran sequentially against local Docker PostgreSQL 16; production verification on `qms-00009-tn7` covered functional journeys only (`24/24` + `14/14` + `#66` guard + browser CSP check), not production load p95 latency.
5. **Partner UAT Step Deviations ([final-uat.md §9.1](./sprints/sprint-3/final-uat.md#91-coverage-notes-scope-executed-vs-the-written-steps)):** FeedbackLoop passed all 16 case IDs (`ACCEPTED`), but for 6 cases (`UAT-F11-03`, `UAT-F11-04`, `UAT-F12-01`–`04`) the partner's recorded steps differed from the written pack steps (e.g., customer `403` / signed-out `401` on analytics, logout/re-login on analytics, duplicate/full/closed-slot race & early check-in, cross-customer appointment `404`, and reload/re-login on appointments). Those exact behaviors are covered by team automated suites (`tests.md` §§5.1–5.2, §5.9) and `v3.0-rc1-postdeploy.txt` (`J0`, `J6.2`–`J6.3`, `J7.5`–`J7.10`), not partner acceptance.
6. **Concurrency Branch Observations & Evidence Run Disclosures:**
   - **`NOSHOW-014` & `NOSHOW-022` (`AC-32`, `AC-45`):** Across 10–20 rounds of parallel F-08 return vs. customer join (`v3.0-final-run.txt`, `f12-green-run.txt`, `rc1-regression-run.txt`), the "join wins" branch was observed every round (`return won 0, join won 10`); the "return wins" branch relies on the `User` → `ServiceQueue` row-lock serialization analyzed in `docs/features/sprint-2-f08-no-show-recovery.md` §10.
   - **Evidence run disclosures (zero flaky or skipped tests in `v3.0-final-run.txt`):** `clean-checkout-rehearsal.txt` Run 1 had 67 failed / 173 skipped due to Windows `localhost` resolving to IPv6 `::1` before Run 2 passed 379/379 server and 171/171 client (0 skipped) using `127.0.0.1`; `f13-quality-green-run.txt` Run 1 had 1 WebKit teardown timeout on `APPT-019` at 60 s before Run 2 passed 38/38 (0 skipped) after raising per-test timeout to 90 s (`retries: 0`). The final combined release-candidate run (`v3.0-final-run.txt` on `14a6fac`) passed **397/397 server, 177/177 client, 114/114 3-browser E2E, and 7/7 `PERF-*` (36/36 ops)** with **0 failed, 0 flaky, and 0 skipped**.

---

## 7. Revision History

| Version | Date | Author | Summary |
|---|---|---|---|
| 1.0 | 2026-11-08 | Team | Initial Sprint 1 baseline traceability (`FR-01`–`FR-13`, `BR-01`–`BR-12`, `NFR-01`–`NFR-08`, `AC-01`–`AC-16`). |
| 1.1 | 2026-11-27 | `@Khwanklao` | Lab 7 Part A (`BR-06`, `CR51-AC1`–`CR51-AC4`) and progressive Sprint 2/3 contract additions (`F-07`–`F-13`). |
| 2.0 | 2026-11-28 | `@Khwanklao` (review: `@TeekhathatTT`) | Deliverable 2 audit & sync to `v2.1-rc1` (`7db98f2`, `qms-00008-zft`, Issue #50): verified zero duplicate AC rows (including `AC-51`–`AC-55`), standardized every table to include `Actual Test File(s)` and `Result & Version`, added Master Per-AC Status Matrix (`AC-01`–`AC-82` + `CR51-AC1`–`CR51-AC4`) with explicit `Implemented? / Executed? / Passed?` columns, synced Sprint 1–3 release statuses, and explicitly enumerated uncovered/planned requirements (`F-12`, `F-13`, Firefox/WebKit E2E, Cloud Run latency, Lab 6 open re-tests). |
| 2.1 | 2026-11-28 | `@TeekhathatTT` (review: `@Khwanklao`) | Adds Appendix A: the complete v1.1 matrix from `7db98f2`, kept as written, which v2.0 had replaced. Updates DEF-66 / `qms-bugbash` availability. Merges `sprint2-staging` (PR #76). |
| 2.2 | 2026-12-02 | `@TeekhathatTT` | F-12 rows for AC-63 – AC-71 in §3.2 and the master matrix: previous cells "`—` *(planned, not yet created)*" / "`—` *(planned)*", "**Planned** (contract v1.0 `fba2e2f`; not implemented / not run)" and "No (contract only) / No / Not run (planned) / Planned — due 13 Dec (`v3.0`)" now name the test files and the result at `52dcfb0` (issue #78). Note added above the totals. AC-72 unchanged. |
| 2.3 | 2026-12-02 | `@TeekhathatTT` | AC-72 rows in §3.2 and the master matrix: previous cells "`—` *(planned, not yet created)*" / "`—` *(planned)*", "**Planned** (contract v1.0 `fba2e2f`; not implemented / not run)" and "No (contract only) / No / Not run (planned) / Planned — due 13 Dec (`v3.0`)" now name the UI tests and the result at `f97520c` (issue #79). PERF-S3-002 and HARD-007 stay planned. |
| 2.4 | 2026-12-04 | `@TeekhathatTT` | Master matrix row AC-81: previous cells "`—` *(planned)*" and "No (contract only) / No / Not run (planned) / Planned — due 13 Dec (`v3.0`)" now name the GCP rehearsal evidence and its result (issue #80). The combined NFR-13 rows in §1 and §3.3 also cover AC-74 (issue #83) and are left for that issue. |
| 2.5 | 2026-12-04 | `@Khwanklao` | F-13 rows for AC-73 and AC-75 in §1.3 (`NFR-09`, `NFR-10`), §3.3 (`NFR-09`, `FR-31, NFR-10, BR-33` for `AC-75`) and §4 Master Matrix (`AC-73`, `AC-75`): previous cells "`—` *(planned, not yet created)*" / "`—` *(planned)*", "**Planned (not implemented / not run)** — due 13 Dec" / "**Planned** (contract v1.0 `fba2e2f`; not implemented / not run)" and "No (contract only) / No / Not run (planned) / Planned — due 13 Dec (`v3.0`)" now name the F-13 test files and 2026-12-04 branch verification results (issue #82). Combined rows shared with AC-74 (`NFR-13` in §1.3 and `NFR-13, BR-33` in §3.3), AC-74, AC-76–AC-80, AC-82, `v2.1-rc1` totals, and Appendix A remain untouched. |
| 2.6 | 2026-12-05 | `@Khwanklao` | F-13 rows for AC-74, AC-76 and AC-77 in §1.3 (`NFR-11`, `NFR-12`, `NFR-13`), §3.3 (`NFR-13, BR-33`, `NFR-11`, `NFR-12`) and §4 Master Matrix (`AC-74`, `AC-76`, `AC-77`): updated from planned to `Tested` on branch `feature/final/f13-quality` (issue #83: HARD-003 4/4, HARD-007 9/9 per browser × 360/1280 px, HARD-008 Chromium 38/38, Firefox 38/38, WebKit 38/38 with 0 skips). Combined `NFR-13` rows accurately note AC-74 and AC-81 are tested while AC-80 remains planned for `v3.0`. AC-78–AC-80, AC-82, `v2.1-rc1` totals, and Appendix A remain untouched. |
| 2.7 | 2026-12-09 | `@TeekhathatTT` | AC-79: master row was "`—` *(planned)* / No (contract only) / No / Not run (planned) / Planned — due 13 Dec (`v3.0`)"; it now records the FeedbackLoop UAT result (issue #84). Header version was 2.6 (2026-12-05). Appendix A (v1.1, kept as written) is unchanged. |
| 2.8 | 2026-12-09 | `@Khwanklao` (review: `@TeekhathatTT`) | Final Part C sync to `v3.0-rc1` (`c726514`, `qms-00009-tn7` / `qms-00010-s92`, PR #95) and final release-candidate code commit `14a6fac` (`sprint3-staging` PR #96–#101 `849efd5`; issue #85): header updated from Version `2.7` / `v2.1-rc1` (`7db98f2`) to Version `2.8` / `v3.0-rc1` + `14a6fac` (moving `v2.1-rc1` to Prior Accepted Releases); updated §§1–5 to Final Handout §3.3 explicit `PASS` / qualified `pending` outcomes with zero unexplained `planned` cells (replacing earlier `v2.1-rc1` "Planned (Contract v1.0 Only)" headings in §3.2–§3.3 and "Tested — not yet released" / "Planned — due 13 Dec" cells in §4); added §1.4 NFR Target vs. Measured Result Summary (`NFR-01`–`NFR-13`, 11/13 PASS incl. all 7 `PERF-*` / 36 ops on `14a6fac`, 2/13 partial/pending `v3.0`); preserved historical `v2.1-rc1` totals (66/86 PASS, 20 planned) and added `v3.0-rc1` / `14a6fac` totals (**84/86 PASS**, **2/86 pending post-release/tag**: `AC-80` `pending: verified on the v3.0 deploy (#81)` and `AC-82` `pending: clean checkout on v3.0 (#80)`); updated §5 Feature Summary (`F-01`–`F-13`) to match `docs/features.md`; updated §6 to retire closed Deliverable 2 & pre-RC gaps (`PERF-S3-002`, `AC-78`) and list remaining open/coverage items (`AC-80`, `AC-82`, `QMS-F01`, Cloud Run load p95, `final-uat.md §9.1` partner deviations, `NOSHOW-014`/`022` & evidence disclosures). **Appendix A (v1.1, kept as written) is unchanged.** The replaced v2.7 header, introduction and §1–§6 are kept verbatim in Appendix B (added in PR #102 review). |
| 2.9 | 2026-12-10 | `@TeekhathatTT` (review: `@Khwanklao`) | `v3.0` release (issues #81, #80): AC-80 and AC-82 from pending to PASS (`v3.0-postdeploy.txt`, `v3.0-clean-checkout.txt`); NFR-07 and NFR-13 to PASS (13/13); totals 86/86; header, §3 headings, F-13 summary and §6 items 1–3 updated. Every replaced line is quoted in Appendix C. |

## Appendix A. Previous traceability matrix (v1.1, kept as written)

Version 2.0 (issue #50, PR #77) restructured this document. To keep the history versioned, the complete previous version from commit `7db98f2` is kept below with its text unchanged. Only its headings are moved down two levels, so that they sit under this appendix. It includes the "Approved Changes" table with the superseded contract versions and the per-sprint *Rev.* notes.

### Traceability Matrix

> **Version:** 1.1 | **Last Updated:** 2026-11-27 | **Sprint 1 Baseline:** commit `e304cd9` (`main`), deployed revision `qms-00005-5kz` | **Change Ref:** Issue #51 (Lab 7 Part A — BR-06)

This document maps the Sprint 1 baseline requirements (and approved Lab 7 changes) to their responsible features, acceptance criteria, and verification tests. Feature titles and sprint assignments are aligned with [features.md](./features.md).

#### Functional Requirements Traceability

| Requirement | Responsible Feature(s) | Sprint | Acceptance Criteria | Planned Test ID(s) |
|---|---|---|---|---|
| FR-01 | F-02 | 1 | AC-01, AC-02 | AUTH-001, AUTH-002, AUTH-004, SEC-001 |
| FR-02 | F-02 | 1 | AC-01, AC-03 | AUTH-003, AUTH-005 |
| FR-03 | F-02, F-05 | 1 | AC-03, AC-04, AC-05 | RBAC-001–RBAC-004 |
| FR-04 | F-03 | 1 | AC-06 | QUEUE-001 |
| FR-05 | F-04 | 1 | AC-07, AC-08 | QUEUE-002 |
| FR-06 | F-03 | 1 | AC-08, AC-09 | NUMBER-001, NUMBER-002, CONCURRENCY-001 |
| FR-07 | F-04 | 1 | AC-10 | QUEUE-006, RBAC-005 |
| FR-08 | F-05 | 1 | AC-04, AC-11 | RBAC-004, QUEUE-007 |
| FR-09 | F-05 | 1 | AC-11, AC-12, AC-13 | FLOW-001–FLOW-003, CONCURRENCY-003 |
| FR-10 | F-05 | 1 | AC-14 | FLOW-004, FLOW-005 |
| FR-11 | F-05 | 1 | AC-15 | FLOW-006, FLOW-007 |
| FR-12 | F-03, F-04, F-05 | 1 | AC-07, AC-13, AC-16; CR51-AC1–CR51-AC4 | API-001, QUEUE-003, QUEUE-004, QUEUE-009, QUEUE-010, QUEUE-011, FLOW-005, FLOW-007, CONCURRENCY-004, CONCURRENCY-005, UI-002 |
| FR-13 | F-01, F-04, F-05 | 1 | AC-08, AC-15 | QUEUE-002, FLOW-002, FLOW-004, FLOW-006, REL-001 |

F-06 is the cross-cutting verification responsibility for this entire baseline; feature ownership above identifies the features that establish each requirement.

#### Business Rules to Tests

| BR ID | Business Rule Summary | Feature(s) | Acceptance Criteria | Test ID(s) |
|---|---|---|---|---|
| BR-01 | FIFO processing by `(joinedAt ASC, id ASC)` for eligible WAITING entries | F-05 | AC-11, AC-12 | QUEUE-007, FLOW-001, FLOW-002 |
| BR-02 | Queue numbers are positive integers scoped to one queue | F-03 | AC-08, AC-09 | NUMBER-001 |
| BR-03 | Queue-number generation uses a database transaction and row lock | F-01, F-03 | AC-09 | NUMBER-002, CONCURRENCY-001 |
| BR-04 | Queue numbers do not reset during Sprint 1 | F-03 | AC-08, AC-09 | NUMBER-001 |
| BR-05 | At most one active entry per customer per queue; completed entries may be rejoined | F-04 | AC-07, AC-08 | QUEUE-003, QUEUE-005, CONCURRENCY-002 |
| BR-06 | A customer may hold at most 2 active entries (`WAITING`, `CALLED`, `SERVING`) across all queues simultaneously; 3rd join rejected with `409 MAX_ACTIVE_ENTRIES_REACHED` (Issue #51) | F-04 | AC-07; CR51-AC1, CR51-AC2, CR51-AC3, CR51-AC4 | QUEUE-008, QUEUE-009, QUEUE-010, QUEUE-011, CONCURRENCY-005, UI-002 |
| BR-07 | Customer reads are self-scoped and operators are restricted to assigned queues | F-02, F-04, F-05 | AC-04, AC-05, AC-10 | RBAC-004, RBAC-005, QUEUE-006 |
| BR-08 | Only OPEN queues appear in the customer catalog and may be joined | F-03, F-04 | AC-06, AC-07 | QUEUE-001, QUEUE-004 |
| BR-09 | Lifecycle is `WAITING -> CALLED -> SERVING -> COMPLETED` with no alternate transitions | F-05 | AC-12, AC-14, AC-15, AC-16 | FLOW-002, FLOW-004, FLOW-005, FLOW-006, FLOW-007 |
| BR-10 | Empty Call Next returns 204 without changing state | F-05 | AC-13 | FLOW-003 |
| BR-11 | Lifecycle timestamps are server-generated UTC values and committed with status changes | F-05 | AC-14, AC-15 | FLOW-002, FLOW-004, FLOW-006 |
| BR-12 | Transactions and database constraints enforce uniqueness and state invariants | F-01, F-03, F-05 | AC-09, AC-12, AC-16 | NUMBER-002, CONCURRENCY-001, CONCURRENCY-003, CONCURRENCY-004 |

#### Non-Functional Requirements Traceability

| NFR ID | Requirement Summary | Responsible Feature(s) | Verification Sprint | Test ID(s) | Verification Method |
|---|---|---|---|---|---|
| NFR-01 | Store passwords only as salted adaptive hashes; do not return or log credentials, hashes, or session secrets. | F-02; F-06 verifies | 1 | SEC-001, AUTH-001, AUTH-002, AUTH-004 | Inspect configured hash method, API responses, and logs during login and invalid-credential tests. |
| NFR-02 | Enforce authorization server-side and require CSRF protection for cookie-authenticated mutations. | F-02, F-05; F-06 verifies | 1 | SEC-002, AUTH-003, AUTH-005, RBAC-001–RBAC-004 | Exercise protected endpoints with missing/expired sessions, unauthorized roles/assignments, and missing/invalid CSRF tokens. Automated (#7): `server/tests/integration-sprint1.test.ts` §1–§2, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts`. |
| NFR-03 | Prevent duplicate queue numbers, active entries, and double-claims under concurrent load. | F-01, F-03, F-05; F-06 verifies | 1 | CONCURRENCY-001–CONCURRENCY-004 | Run database-backed parallel joins, duplicate joins, call-next operations, and stale mutations; assert uniqueness and valid state. Automated (#7): `server/tests/integration-sprint1.test.ts` §4 (mixed races + SQL invariants). |
| NFR-04 | Meet local performance targets on a seeded 1,000-entry dataset. | F-03–F-05; F-06 verifies | 1 | PERF-001 | Execute 100 requests per operation against the local database and measure p95: reads <= 500 ms, mutations <= 1,000 ms. Automated (#7): `server/tests/nfr/perf-001.ts` (`npm run test:perf --workspace=server`). *Rev. 2026-11-27:* Sprint 2 F-07 cancel mutation measured by PERF-S2-001 (`server/tests/nfr/perf-s2-001-cancel.ts`, see Sprint 2 section). |
| NFR-05 | Return mutation success only after the database commit is durable. | F-01, F-05; F-06 verifies | 1 | REL-001 | Verify mutation responses follow commit and that committed records remain after application/database restart validation. Automated (#7): `server/tests/nfr/rel-001.ts` (`npm run test:rel --workspace=server`). |
| NFR-06 | Keep customer and operator flows usable without horizontal overflow at 360 px and 1280 px. | F-04, F-05; F-06 verifies | 1 | UI-001 | Run browser E2E checks for the core flows at both viewport widths and assert no page-level horizontal overflow. Automated (#7): `e2e/tests/responsive.spec.ts`. |
| NFR-07 | Reproduce local setup and seed required test accounts and queues from a clean checkout. | F-01; F-06 verifies | 1 | SETUP-001 | Follow documented setup from a clean checkout and confirm required seeded records are created without manual intervention. |
| NFR-08 | Support customer and operator workflows without exposing private or unassigned queue information. | F-02, F-04, F-05; F-06 verifies | 1 | QUEUE-006, RBAC-004, RBAC-005, FLOW-009, FLOW-010 | Verify customer ownership/privacy, operator assignment restrictions, and both customer/operator E2E workflows. Automated (#7): `e2e/tests/customer-flow.spec.ts`, `e2e/tests/operator-flow.spec.ts`, `e2e/tests/authorization.spec.ts`, `server/tests/integration-sprint1.test.ts`. |

#### Acceptance Criteria to Planned Tests

| Acceptance Criteria | Test ID(s) |
|---|---|
| AC-01 | AUTH-001, AUTH-002, AUTH-003 |
| AC-02 | AUTH-004 |
| AC-03 | AUTH-005, RBAC-001, RBAC-002, RBAC-003 |
| AC-04 | RBAC-004, QUEUE-007 |
| AC-05 | RBAC-001, RBAC-002, RBAC-003, RBAC-004 |
| AC-06 | QUEUE-001 |
| AC-07 | QUEUE-002, QUEUE-003, QUEUE-004, QUEUE-008 |
| AC-08 | QUEUE-002, QUEUE-005, NUMBER-001 |
| AC-09 | NUMBER-001, NUMBER-002, CONCURRENCY-001 |
| AC-10 | QUEUE-006, RBAC-005 |
| AC-11 | QUEUE-007, FLOW-001 |
| AC-12 | FLOW-001, FLOW-002, CONCURRENCY-003 |
| AC-13 | FLOW-003 |
| AC-14 | FLOW-004, FLOW-005 |
| AC-15 | FLOW-006, FLOW-007 |
| AC-16 | API-001, QUEUE-003, QUEUE-004, FLOW-005, FLOW-007, CONCURRENCY-004 |

#### Feature Inventory Summary

| Feature ID | Title | Sprint |
|---|---|---|
| F-01 | Foundation and persistence baseline | 1 |
| F-02 | Authentication and RBAC | 1 |
| F-03 | Queue catalog and number allocation | 1 |
| F-04 | Customer queue join and own-state retrieval | 1 |
| F-05 | Operator lifecycle management | 1 |
| F-06 | Integration and regression verification | 1 |
| F-07 | Customer cancellation and queue withdrawal | 2 (specified, contract v1) |
| F-08 | No-show handling and recovery | 2 (specified, contract v1) |
| F-09 | Multi-counter support | 2 (implemented and verified locally; pending review) |
| F-10 | Priority queue policy | 2 (implemented and verified locally at `a286f9b`; pending PR review and release) |
| F-11 | Operational analytics | 3 |
| F-12 | Advance appointment booking | 3 |
| F-13 | Product hardening and launch readiness | 3 |

#### Coverage Gaps and Approved Changes

##### Sprint 1 Baseline Coverage

Every baseline functional requirement (FR-01–FR-13), business rule (BR-01–BR-12), and non-functional requirement (NFR-01–NFR-08) has a responsible feature and at least one planned verification test in the traceability tables above. The NFR-specific tests added to the test specification are planned activities, not evidence of execution or passing results. The referenced acceptance criteria IDs AC-01–AC-16 are present in the SRS requirement definitions.

##### Future Sprint Allocation

- Sprint 2: F-07 Customer cancellation and queue withdrawal; F-08 No-show handling and recovery; F-09 Multi-counter support; F-10 Priority queue policy.
- Sprint 3: F-11 Operational analytics; F-12 Advance appointment booking; F-13 Product hardening and launch readiness.

These features are intentionally deferred from Sprint 1. Their future-specific requirements have not yet been defined in the current SRS; this is planned future scope, not an uncovered Sprint 1 baseline.

*Rev. 2026-11-27:* F-07 now has requirements (FR-14, BR-13, BR-14, AC-17–AC-24 in SRS v2.0); see the Sprint 2 section below. F-08–F-13 are still unspecified. *Rev. 2026-11-27 (F-08):* F-08 now has requirements (FR-15, FR-16, BR-15–BR-17, AC-25–AC-34 in SRS v3.0); see the F-08 section below. F-09–F-13 are still unspecified. *Rev. 2026-11-27 (F-09):* F-09 now has requirements (FR-17–FR-19, BR-18–BR-20, AC-35–AC-44 in SRS v4.0); see the F-09 section below. F-10–F-13 are still unspecified. *Rev. 2026-11-28 (F-10):* F-10 now has requirements (FR-20–FR-22, BR-01 rev. 5.0, BR-21–BR-23, AC-46–AC-55 in SRS v5.1); see the F-10 section below. F-11–F-13 remain unspecified.

##### Approved Changes

| Date | Issue / CR | Baseline Ref | Summary | Updated Contracts & Tests |
|---|---|---|---|---|
| 2026-11-27 | Issue #51 (Lab 7 Part A — BR-06) | Commit `e304cd9` (`main`), Cloud Run revision `qms-00005-5kz` | Updated `BR-06` from unlimited simultaneous queues to at most 2 active entries (`WAITING`, `CALLED`, `SERVING`) per customer across all queues (`409 MAX_ACTIVE_ENTRIES_REACHED`); preserved `BR-05` (`409 DUPLICATE_ACTIVE_ENTRY`). | [srs.md](./srs.md) (v1.1), [features/sprint-1-core-queue.md](./features/sprint-1-core-queue.md) (v1.1), [system-sds.md](./system-sds.md) (v1.1), [api-spec.md](./sprints/sprint-1/api-spec.md) (v1.1), [ui-spec.md](./sprints/sprint-1/ui-spec.md) (v1.1), [tests.md](./sprints/sprint-1/tests.md) (v1.1: `QUEUE-009`–`QUEUE-011`, `CONCURRENCY-005`, `UI-002`), [labs/lab-07/impact-analysis.md](./labs/lab-07/impact-analysis.md) |

*Rev. 2026-11-27:* the F-07 change below is proposed in contract v1 and is **pending review** by @Khwanklao. It is not yet an approved change.

| Change | Date | Affected IDs | Status |
|---|---|---|---|
| F-07 customer cancellation (SRS v2.0) | 2026-11-27 | adds FR-14, BR-13, BR-14, AC-17–AC-24; revises BR-05, BR-09 | proposed, review pending |
| F-08 no-show handling and recovery (SRS v3.0) | 2026-11-27 | adds FR-15, FR-16, BR-15–BR-17, AC-25–AC-34, error code `RECOVERY_LIMIT_REACHED`; revises BR-05, BR-09 | proposed, review pending |
| F-09 multi-counter support (SRS v4.0) | 2026-11-27 | adds FR-17–FR-19, BR-18–BR-20, AC-35–AC-44, error codes `COUNTER_CLOSED` and `NO_WAITING_ENTRIES`; updates BR-10 and BR-16 notes | superseded by v4.1 (review fixes) |
| F-09 multi-counter support (SRS v4.1, contract v1.1) | 2026-11-27 | refines BR-19 (legacy Call Next trade-off), BR-20 & AC-41(c) (composite FK `MATCH SIMPLE`), AC-40(a) (parallel `SKIP LOCKED` wording), AC-42 & AC-43 (disabled non-owned counters, 0-usable-counter fallback, `CALLED`/`SERVING`-only badges) | approved and merged to `sprint2-staging` (@TeekhathatTT) |
| F-09 multi-counter support (SRS v4.2, contract v1.2) | 2026-11-27 | aligns AC-37 / COUNTER-004 unknown `queueId` to `404 RESOURCE_NOT_FOUND` (matching existing `requireQueueAssignment` middleware) | superseded by v4.3 (implementation PR review fixes) |
| F-09 multi-counter support (SRS v4.3, contract v1.3) | 2026-11-27 | adds `ON UPDATE RESTRICT` to BR-20/AC-41(c), strict counter loading/error/poll-error fallback gate + `403`/`409` refetch to AC-42, `(serviceQueueId, name)` seed upsert + honest E2E regression wording + `COUNTER-019` legacy fallback E2E to AC-44 | implemented locally, PR re-review pending (@TeekhathatTT) |
| F-10 priority queue policy (SRS v5.0, contract v1.0) | 2026-11-28 | extends BR-01 (priority-aware FIFO), adds FR-20–FR-22, BR-21–BR-23, AC-46–AC-55, updates BR-16 & BR-19 notes | superseded by v5.1 (review fixes) |
| F-10 priority queue policy (SRS v5.1, contract v1.1) | 2026-11-28 | aligns AC-51(b)/PRIO-011 on `SKIP LOCKED` race outcome (c), mandates body-before-DB join validation (BR-21/AC-50), scopes operator list priority sort to `WAITING`-only (BR-23/AC-47), documents starvation risk & non-monotonic `aheadCount` UI note, syncs all Sprint 2 docs with canonical STS in `tests.md` §9 | approved and merged to `sprint2-staging` (PR #67, `4b93e72`, `@TeekhathatTT`); implemented and verified locally (RED `c99236b`, GREEN `a286f9b`; PR review & release pending) |

#### Sprint 2 — F-07 Customer Cancellation Traceability

*Rev. 2026-11-27 (results):* every test below was executed. Result = outcome of the green run at commit `61e9daf` (see [sprints/sprint-2/tests.md §6](./sprints/sprint-2/tests.md#6-execution-results) and the raw output in `docs/sprints/sprint-2/evidence/f07-green-run.txt`). Release status: pending release (not yet on `main` or deployed). Test specification: [sprints/sprint-2/tests.md](./sprints/sprint-2/tests.md).

##### Requirements to tests

| Requirement | Feature | Sprint | AC | Test ID(s) | Test file | Result (commit) | Contract version |
|---|---|---|---|---|---|---|---|
| FR-14 | F-07 | 2 | AC-17–AC-24 | CANCEL-001–CANCEL-020 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | passed (61e9daf) | v1 |
| BR-13 | F-07 | 2 | AC-18, AC-19, AC-20 | CANCEL-001, CANCEL-003–CANCEL-009 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| BR-14 | F-07 | 2 | AC-17, AC-22, AC-23 | CANCEL-002, CANCEL-012–CANCEL-015, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| BR-05 (rev. 2.0) | F-04, F-07 | 2 | AC-21 | CANCEL-010, CANCEL-011, CANCEL-017 | `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | passed (61e9daf) | v1 |
| BR-09 (rev. 2.0) | F-05, F-07 | 2 | AC-18 | CANCEL-001, CANCEL-003 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| BR-01, BR-10 (F-05 cross-feature) | F-05, F-07 | 2 | AC-22 | CANCEL-012, CANCEL-013 | `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| BR-07, NFR-02, NFR-08 | F-02, F-07 | 2 | AC-19 | CANCEL-004–CANCEL-008 | `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| BR-12, NFR-03, NFR-05 | F-07 | 2 | AC-23 | CANCEL-014, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| FR-07, FR-13 | F-04, F-07 | 2 | AC-17 | CANCEL-002, CANCEL-015 | `server/tests/f07-customer-cancellation.test.ts` | passed (61e9daf) | v1 |
| NFR-06 | F-07 | 2 | AC-24 | CANCEL-016, CANCEL-019 | `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | passed (61e9daf) | v1 |
| NFR-04 | F-07 | 2 | operations of AC-17, AC-21, AC-22 | PERF-S2-001 | `server/tests/nfr/perf-s2-001-cancel.ts` | passed (run 2026-11-27 on the `61e9daf` code; cancel p95 16.4 ms ≤ 1,000 ms; `docs/sprints/sprint-2/evidence/perf-s2-001.txt`) | v1 (*rev. 2026-11-27:* row added after PR #56 review; before it, NFR-04 was listed as applying but not measured) |
| FR-01–FR-13 (regression) | F-06 | 2 | AC-01–AC-16 | REG-S2-001 | existing Sprint 1 suites | passed (61e9daf) | v1 |

##### Acceptance criteria to tests

| Acceptance Criteria | Test ID(s) | Result |
|---|---|---|
| AC-17 | CANCEL-002, CANCEL-015, CANCEL-017 | passed (61e9daf) |
| AC-18 | CANCEL-001, CANCEL-003, CANCEL-018 | passed (61e9daf) |
| AC-19 | CANCEL-004, CANCEL-005, CANCEL-006, CANCEL-007, CANCEL-008 | passed (61e9daf) |
| AC-20 | CANCEL-009 | passed (61e9daf) |
| AC-21 | CANCEL-010, CANCEL-011, CANCEL-017 | passed (61e9daf) |
| AC-22 | CANCEL-012, CANCEL-013 | passed (61e9daf) |
| AC-23 | CANCEL-014, CANCEL-020 | passed (61e9daf) |
| AC-24 | CANCEL-016, CANCEL-017, CANCEL-018, CANCEL-019 | passed (61e9daf) |


#### Sprint 2 — F-08 No-show Handling and Recovery Traceability

Contract v1 (2026-11-27, issue #41). Every result below is `planned` until the test has been executed. *Rev. 2026-11-27 (results):* every test below was executed; Result = outcome of the green run at commit `37fd6c0` (see [sprints/sprint-2/tests.md §7.5](./sprints/sprint-2/tests.md#75-execution-results-f-08) and `docs/sprints/sprint-2/evidence/f08-green-run.txt`). Release status: pending release. Test specification: [sprints/sprint-2/tests.md §7](./sprints/sprint-2/tests.md#7-f-08-no-show-handling-and-recovery).

##### Requirements to tests

| Requirement | Feature | Sprint | AC | Test ID(s) | Test file | Result (commit) | Contract version |
|---|---|---|---|---|---|---|---|
| FR-15 | F-08 | 2 | AC-25, AC-26, AC-27, AC-31, AC-32, AC-33 | NOSHOW-001–NOSHOW-004, NOSHOW-011, NOSHOW-012, NOSHOW-015, NOSHOW-017, NOSHOW-019, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | passed (37fd6c0) | v1 |
| FR-16 | F-08 | 2 | AC-27–AC-30, AC-32, AC-33 | NOSHOW-001, NOSHOW-005–NOSHOW-010, NOSHOW-013, NOSHOW-014, NOSHOW-015, NOSHOW-017, NOSHOW-019 | same four files | passed (37fd6c0) | v1 |
| BR-15 | F-08 | 2 | AC-25, AC-26, AC-27 | NOSHOW-001–NOSHOW-004, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-16 | F-08 | 2 | AC-27–AC-30 | NOSHOW-001, NOSHOW-005–NOSHOW-009 | same | passed (37fd6c0) | v1 |
| BR-17 | F-08 | 2 | AC-25, AC-28, AC-29, AC-31 | NOSHOW-002, NOSHOW-006, NOSHOW-007, NOSHOW-008, NOSHOW-011 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-05 (rev. 3.0) | F-04, F-08 | 2 | AC-30, AC-32 | NOSHOW-009, NOSHOW-014 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-16 (rev. 4.5), BR-06 | F-08, Lab 7 | 2 | AC-45 | NOSHOW-021, NOSHOW-022, NOSHOW-023 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | passed (4c6c7a7) | v1.1 |
| BR-09 (rev. 3.0) | F-05, F-08 | 2 | AC-26, AC-29 | NOSHOW-001, NOSHOW-003, NOSHOW-007, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-01, BR-10 (F-05 cross-feature) | F-05, F-08 | 2 | AC-28, AC-31 | NOSHOW-006, NOSHOW-011 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-13 (F-07 cross-feature) | F-07, F-08 | 2 | AC-30 | NOSHOW-010 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-07, FR-03, NFR-02, NFR-08 | F-02, F-08 | 2 | AC-27 | NOSHOW-004, NOSHOW-005 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| BR-12, NFR-03, NFR-05 | F-08 | 2 | AC-32 | NOSHOW-012, NOSHOW-013, NOSHOW-014 | `server/tests/f08-no-show-recovery.test.ts` | passed (37fd6c0) | v1 |
| FR-07, FR-13 | F-04, F-08 | 2 | AC-25, AC-34 | NOSHOW-002, NOSHOW-016, NOSHOW-018 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | passed (37fd6c0) | v1 |
| NFR-06 | F-08 | 2 | AC-33 | NOSHOW-015, NOSHOW-019 | `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | passed (37fd6c0) | v1 |
| NFR-04 | F-08 | 2 | operations of AC-25, AC-28, AC-31 | PERF-S2-002 | `server/tests/nfr/perf-s2-002-no-show.ts` | passed (37fd6c0) | v1 |
| FR-01–FR-14 (regression) | F-06 | 2 | AC-01–AC-24 | REG-S2-002 | existing suites | passed (37fd6c0) | v1 |

##### Acceptance criteria to tests

| Acceptance Criteria | Test ID(s) | Result |
|---|---|---|
| AC-25 | NOSHOW-002, NOSHOW-017 | passed (37fd6c0) |
| AC-26 | NOSHOW-001, NOSHOW-003, NOSHOW-020 | passed (37fd6c0) |
| AC-27 | NOSHOW-004, NOSHOW-005 | passed (37fd6c0) |
| AC-28 | NOSHOW-006, NOSHOW-017 | passed (37fd6c0) |
| AC-29 | NOSHOW-001, NOSHOW-007, NOSHOW-008, NOSHOW-017 | passed (37fd6c0) |
| AC-30 | NOSHOW-009, NOSHOW-010 | passed (37fd6c0) |
| AC-31 | NOSHOW-011 | passed (37fd6c0) |
| AC-32 | NOSHOW-012, NOSHOW-013, NOSHOW-014 | passed (37fd6c0) |
| AC-33 | NOSHOW-015, NOSHOW-017, NOSHOW-019 | passed (37fd6c0) |
| AC-34 | NOSHOW-016, NOSHOW-018 | passed (37fd6c0) |
| AC-45 | NOSHOW-021, NOSHOW-022, NOSHOW-023 | passed (4c6c7a7) |

#### Sprint 2 — F-09 Multi-counter Support Traceability

Contract v1.3 (2026-11-27, issue #42, SRS v4.3, author @Khwanklao). *Rev. 2026-11-27 (results):* every test below was executed locally on `feature/sprint2/42-multi-counter-impl` (see [sprints/sprint-2/tests.md §8.5](./sprints/sprint-2/tests.md#85-execution-results-f-09) and [evidence/perf-s2-003.txt](./sprints/sprint-2/evidence/perf-s2-003.txt)). Release status: pending PR re-review and release. Test specification: [sprints/sprint-2/tests.md §8](./sprints/sprint-2/tests.md#8-f-09-multi-counter-support).

##### Requirements to tests

| Requirement | Feature | Sprint | AC | Test ID(s) | Test file | Result | Contract version |
|---|---|---|---|---|---|---|---|
| FR-17 | F-09 | 2 | AC-35, AC-36, AC-37, AC-42 | COUNTER-001–COUNTER-005, COUNTER-014, COUNTER-016, COUNTER-018, COUNTER-019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | passed (local, 2026-11-27) | v1.3 |
| FR-18 | F-09 | 2 | AC-37–AC-42 | COUNTER-001, COUNTER-005–COUNTER-012, COUNTER-014, COUNTER-016–COUNTER-019 | same four files | passed (local, 2026-11-27) | v1.3 |
| FR-19 | F-09 | 2 | AC-38, AC-42, AC-43, AC-44 | COUNTER-006, COUNTER-014–COUNTER-019 | `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-18 | F-09 | 2 | AC-35, AC-36, AC-37 | COUNTER-001–COUNTER-005, COUNTER-013 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-19 (rev. 4.1) | F-09 | 2 | AC-38, AC-39, AC-40 | COUNTER-001, COUNTER-006–COUNTER-011 | same | passed (local, 2026-11-27) | v1.3 |
| BR-20 (rev. 4.3) | F-09 | 2 | AC-38, AC-41 | COUNTER-006, COUNTER-009, COUNTER-012, COUNTER-013 | `server/tests/f09-multi-counter.test.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-10 (rev. 4.0 note) | F-05, F-09 | 2 | AC-39 | COUNTER-008, COUNTER-009, COUNTER-019 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-16 (rev. 4.0 note, F-08 cross-feature) | F-08, F-09 | 2 | AC-41 | COUNTER-012, COUNTER-017 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-14 (F-07 cross-feature) | F-07, F-09 | 2 | AC-41 | COUNTER-012 | `server/tests/f09-multi-counter.test.ts` | passed (local, 2026-11-27) | v1.3 |
| BR-07, FR-03, NFR-02, NFR-08 | F-02, F-09 | 2 | AC-35, AC-37, AC-42, AC-43 | COUNTER-002, COUNTER-004, COUNTER-005, COUNTER-014, COUNTER-015 | `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx` | passed (local, 2026-11-27) | v1.3 |
| BR-12, NFR-03, NFR-05 | F-09 | 2 | AC-36, AC-40, AC-41 | COUNTER-003, COUNTER-010, COUNTER-011, COUNTER-013 | `server/tests/f09-multi-counter.test.ts` | passed (local, 2026-11-27) | v1.3 |
| NFR-06 | F-09 | 2 | AC-42, AC-43 | COUNTER-014, COUNTER-015, COUNTER-018 | `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | passed (local, 2026-11-27) | v1.3 |
| NFR-07 | F-01, F-09 | 2 | AC-44 | COUNTER-013 | `server/tests/f09-multi-counter.test.ts` | passed (local, 2026-11-27) | v1.3 |
| NFR-04 | F-09 | 2 | AC-44 (operations of AC-35, AC-36, AC-38) | PERF-S2-003 | `server/tests/nfr/perf-s2-003-multi-counter.ts` | passed (local, 2026-11-27; worst read p95 `103.9 ms`, worst mutation p95 `94.6 ms`; `docs/sprints/sprint-2/evidence/perf-s2-003.txt`) | v1.3 |
| FR-01–FR-16 (regression) | F-06 | 2 | AC-01–AC-34, AC-44 | REG-S2-003, COUNTER-019 | existing Sprint 1, F-07, and F-08 suites (202 server + 105 client unmodified; 6 E2E specs updated for `Counter 1` + `COUNTER-019` legacy fallback E2E) | passed (local, 2026-11-27; Server 236/236, Client 125/125, E2E 22/22) | v1.3 |

##### Acceptance criteria to tests

| Acceptance Criteria | Test ID(s) | Result |
|---|---|---|
| AC-35 | COUNTER-002, COUNTER-016 | passed (local, 2026-11-27) |
| AC-36 | COUNTER-003, COUNTER-016 | passed (local, 2026-11-27) |
| AC-37 | COUNTER-001, COUNTER-004, COUNTER-005 | passed (local, 2026-11-27) |
| AC-38 | COUNTER-006, COUNTER-008, COUNTER-016 | passed (local, 2026-11-27) |
| AC-39 | COUNTER-001, COUNTER-007, COUNTER-008, COUNTER-009, COUNTER-016, COUNTER-017, COUNTER-019 | passed (local, 2026-11-27) |
| AC-40 | COUNTER-010, COUNTER-011 | passed (local, 2026-11-27) |
| AC-41 | COUNTER-012, COUNTER-013, COUNTER-017 | passed (local, 2026-11-27) |
| AC-42 | COUNTER-014, COUNTER-016, COUNTER-017, COUNTER-018, COUNTER-019 | passed (local, 2026-11-27) |
| AC-43 | COUNTER-015, COUNTER-016, COUNTER-017, COUNTER-018, COUNTER-019 | passed (local, 2026-11-27) |
| AC-44 | COUNTER-013, COUNTER-019, PERF-S2-003, REG-S2-003 | passed (local, 2026-11-27) |

#### Sprint 2 — F-10 Priority Queue Policy Traceability

Contract v1.1 (2026-11-28, issue #43, SRS v5.1, author `@Khwanklao`, approved and merged in PR #67 at `4b93e72` by `@TeekhathatTT`). *Rev. 2026-11-28 (results):* every test below was executed locally on `feature/sprint2/43-priority-queue-policy-impl` at GREEN commit `a286f9b` (TDD RED baseline `c99236b`; see [sprints/sprint-2/tests.md §9.5](./sprints/sprint-2/tests.md#95-execution-results-f-10), [evidence/perf-s2-004.txt](./sprints/sprint-2/evidence/perf-s2-004.txt), and [evidence/f10-evidence-notes.md](./sprints/sprint-2/evidence/f10-evidence-notes.md)). Release status: pending PR review into `sprint2-staging`, merge to `main`, and Cloud Run deployment. Authoritative test specification: [sprints/sprint-2/tests.md §9](./sprints/sprint-2/tests.md#9-f-10-priority-queue-policy). Design: [features/sprint-2-f10-priority-queue-policy.md](./features/sprint-2-f10-priority-queue-policy.md).

##### Requirements to tests

| Requirement | Feature | Sprint | AC | Test ID(s) | Test file | Result (commit) | Contract version |
|---|---|---|---|---|---|---|---|
| FR-20 | F-10 | 2 | AC-46, AC-48, AC-49, AC-50 | PRIO-001, PRIO-002, PRIO-005–PRIO-009, PRIO-014, PRIO-016, PRIO-017 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | passed (`a286f9b`) | v1.1 |
| FR-21 | F-10 | 2 | AC-47, AC-51, AC-52, AC-53 | PRIO-001, PRIO-003, PRIO-004, PRIO-010–PRIO-013, PRIO-016, PRIO-017, PERF-S2-004 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts`, `server/tests/nfr/perf-s2-004-priority.ts` | passed (`a286f9b`) | v1.1 |
| FR-22 | F-10 | 2 | AC-46, AC-54, AC-55 | PRIO-002, PRIO-014–PRIO-018 | `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | passed (`a286f9b`) | v1.1 |
| BR-01 (rev. 5.0) | F-05, F-10 | 2 | AC-47 | PRIO-001, PRIO-003, PRIO-004, PRIO-016 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | passed (`a286f9b`) | v1.1 |
| BR-21 (rev. 5.1) | F-04, F-10 | 2 | AC-46, AC-50 | PRIO-002, PRIO-008, PRIO-009 | `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| BR-22 (rev. 5.1) | F-10 | 2 | AC-48, AC-49, AC-50 | PRIO-001, PRIO-005–PRIO-008 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| BR-23 (rev. 5.1) | F-07, F-08, F-09, F-10 | 2 | AC-46, AC-47, AC-51, AC-52, AC-53 | PRIO-002–PRIO-004, PRIO-010–PRIO-013 | `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| BR-16 (rev. 5.0 note, F-08 cross-feature) | F-08, F-10 | 2 | AC-52 | PRIO-012, PRIO-017 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | passed (`a286f9b`) | v1.1 |
| BR-19 (rev. 5.0 note, F-09 cross-feature) | F-09, F-10 | 2 | AC-47, AC-51 | PRIO-003, PRIO-010, PRIO-011 | `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| BR-14 (F-07 cross-feature) | F-07, F-10 | 2 | AC-52 | PRIO-011, PRIO-012 | `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| FR-03, BR-07, NFR-02, NFR-08 | F-02, F-10 | 2 | AC-50, AC-54, AC-55 | PRIO-008, PRIO-009, PRIO-014, PRIO-015 | `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx` | passed (`a286f9b`) | v1.1 |
| BR-12, NFR-03, NFR-05 | F-10 | 2 | AC-48, AC-51, AC-53 | PRIO-005, PRIO-010, PRIO-011, PRIO-013 | `server/tests/f10-priority-queue.test.ts` | passed (`a286f9b`) | v1.1 |
| NFR-06 | F-10 | 2 | AC-54, AC-55 | PRIO-014, PRIO-015, PRIO-018 | `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | passed (`a286f9b`) | v1.1 |
| NFR-04 | F-10 | 2 | AC-53 (operations of AC-47, AC-48) | PERF-S2-004 | `server/tests/nfr/perf-s2-004-priority.ts` | passed (`a286f9b`; `PATCH /priority` p95 `35.2 ms`, `POST call-next` p95 `60.4 ms`, `GET entries` p95 `136.2 ms`, `GET aheadCount` p95 `25.7 ms`; `docs/sprints/sprint-2/evidence/perf-s2-004.txt`) | v1.1 |
| FR-01–FR-19 (regression) | F-06 | 2 | AC-01–AC-45, AC-55 | REG-S2-004 | existing Sprint 1, Lab 7 BR-06, F-07, F-08, and F-09 suites (245 server + 22 E2E unmodified; 1-line button-query scope adjustment in `client/src/test/f08-noShow.test.tsx`) | passed (`a286f9b`; Server 280/280, Client 138/138, E2E 25/25) | v1.1 |

##### Acceptance criteria to tests

| Acceptance Criteria | Test ID(s) | Result |
|---|---|---|
| AC-46 | PRIO-002, PRIO-009, PRIO-016 | passed (`a286f9b`) |
| AC-47 | PRIO-001, PRIO-003, PRIO-004, PRIO-016 | passed (`a286f9b`) |
| AC-48 | PRIO-005, PRIO-016 | passed (`a286f9b`) |
| AC-49 | PRIO-001, PRIO-006, PRIO-007, PRIO-017 | passed (`a286f9b`) |
| AC-50 | PRIO-007, PRIO-008, PRIO-009 | passed (`a286f9b`) |
| AC-51 | PRIO-010, PRIO-011 | passed (`a286f9b`) |
| AC-52 | PRIO-012, PRIO-017 | passed (`a286f9b`) |
| AC-53 | PRIO-013, PERF-S2-004 | passed (`a286f9b`) |
| AC-54 | PRIO-014, PRIO-016, PRIO-017, PRIO-018 | passed (`a286f9b`) |
| AC-55 | PRIO-015, PRIO-016, PRIO-018, REG-S2-004 | passed (`a286f9b`) |

#### Sprint 3 — F-11, F-12, F-13 Traceability

These rows are from the contracts v1.0 (2026-11-28, issue #44, SRS v6.0, author `@TeekhathatTT`, review by `@Khwanklao` pending). Every test is `planned` until it has been executed. The canonical STS is [sprints/sprint-3/tests.md](./sprints/sprint-3/tests.md). *Rev. 2026-11-28 (F-11 results):* the F-11 rows were executed at `e2ea189` and now show `passed` (red `eb01c13`; see tests.md §5.1). F-12 and F-13 rows stay `planned`.

##### Requirements to tests

| Requirement | Feature | Sprint | AC | Test ID(s) | Result | Contract version |
|---|---|---|---|---|---|---|
| FR-23 | F-11 | 3 | AC-56–AC-61 | ANALYTICS-001–ANALYTICS-009, PERF-S3-001 | passed (`e2ea189`) | v1.0 |
| FR-24 | F-11 | 3 | AC-62 | ANALYTICS-010–ANALYTICS-012, REG-S3-001 | passed (`e2ea189`) | v1.0 |
| BR-24 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-002–ANALYTICS-004, ANALYTICS-009 | passed (`e2ea189`) | v1.0 |
| BR-25 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-001, ANALYTICS-002, ANALYTICS-004 | passed (`e2ea189`) | v1.0 |
| BR-26 | F-11 | 3 | AC-58–AC-60 | ANALYTICS-001, ANALYTICS-005–ANALYTICS-008 | passed (`e2ea189`) | v1.0 |
| NFR-04 (F-11) | F-11 | 3 | AC-61 | PERF-S3-001 | passed (`e2ea189`) | v1.0 |
| FR-25 | F-12 | 3 | AC-63, AC-64 | APPT-002–APPT-005 | planned | v1.0 |
| FR-26 | F-12 | 3 | AC-65 | APPT-006 | planned | v1.0 |
| FR-27 | F-12 | 3 | AC-66, AC-67, AC-71 | APPT-001, APPT-007–APPT-010, APPT-020 | planned | v1.0 |
| FR-28 | F-12 | 3 | AC-68, AC-70 | APPT-001, APPT-011, APPT-015 | planned | v1.0 |
| FR-29 | F-12 | 3 | AC-69, AC-71 | APPT-012–APPT-014, APPT-016, APPT-017 | planned | v1.0 |
| FR-30 | F-12 | 3 | AC-72 | APPT-018, APPT-019 | planned | v1.0 |
| BR-27 | F-12 | 3 | AC-63, AC-64 | APPT-002–APPT-005 | planned | v1.0 |
| BR-28 | F-12 | 3 | AC-65, AC-66 | APPT-001, APPT-006, APPT-008 | planned | v1.0 |
| BR-29 | F-12 | 3 | AC-66, AC-67 | APPT-008–APPT-010, APPT-020 | planned | v1.0 |
| BR-30 | F-12 | 3 | AC-68 | APPT-011 | planned | v1.0 |
| BR-31, BR-21 (rev. 6.0 note) | F-10, F-12 | 3 | AC-69, AC-71 | APPT-012–APPT-014, APPT-016, APPT-017 | planned | v1.0 |
| BR-32 | F-12 | 3 | AC-70 | APPT-001, APPT-015 | planned | v1.0 |
| FR-31, NFR-10, BR-33 | F-13 | 3 | AC-75 | HARD-004–HARD-006 | planned | v1.0 |
| FR-32 | F-13 | 3 | AC-78–AC-82 | HARD-009–HARD-012 | planned | v1.0 |
| NFR-09 | F-13 | 3 | AC-73 | HARD-001, HARD-002 | planned | v1.0 |
| NFR-11 | F-13 | 3 | AC-76 | HARD-007 | planned | v1.0 |
| NFR-12 | F-13 | 3 | AC-77 | HARD-008 | planned | v1.0 |
| NFR-13, BR-33 | F-13 | 3 | AC-74, AC-81 | HARD-003, HARD-012 | planned | v1.0 |

##### Acceptance criteria to tests

| Acceptance Criteria | Test ID(s) | Result |
|---|---|---|
| AC-56 | ANALYTICS-001, ANALYTICS-002, ANALYTICS-009 | passed (`e2ea189`) |
| AC-57 | ANALYTICS-003, ANALYTICS-004, ANALYTICS-009 | passed (`e2ea189`) |
| AC-58 | ANALYTICS-001, ANALYTICS-005 | passed (`e2ea189`) |
| AC-59 | ANALYTICS-001, ANALYTICS-006 | passed (`e2ea189`) |
| AC-60 | ANALYTICS-007, ANALYTICS-008 | passed (`e2ea189`) |
| AC-61 | PERF-S3-001 | passed (`e2ea189`) |
| AC-62 | ANALYTICS-010–ANALYTICS-012, REG-S3-001 | passed (`e2ea189`) |
| AC-63 | APPT-002–APPT-004 | planned |
| AC-64 | APPT-005 | planned |
| AC-65 | APPT-006 | planned |
| AC-66 | APPT-001, APPT-007, APPT-008, APPT-020 | planned |
| AC-67 | APPT-009, APPT-010, APPT-017, APPT-020 | planned |
| AC-68 | APPT-001, APPT-011 | planned |
| AC-69 | APPT-001, APPT-012–APPT-014 | planned |
| AC-70 | APPT-001, APPT-015 | planned |
| AC-71 | APPT-016, APPT-017 | planned |
| AC-72 | APPT-018, APPT-019, HARD-007 | planned |
| AC-73 | HARD-001, HARD-002 | planned |
| AC-74 | HARD-003 | planned |
| AC-75 | HARD-004–HARD-006 | planned |
| AC-76 | HARD-007 | planned |
| AC-77 | HARD-008 | planned |
| AC-78 | HARD-009 | planned |
| AC-79 | HARD-010 | planned |
| AC-80 | HARD-011 | planned |
| AC-81 | HARD-012 | planned |
| AC-82 | HARD-012 | planned |

## Appendix B. Previous traceability matrix (v2.7, kept as written)

This is the v2.7 header, introduction and §1–§6 exactly as they stood before rev 2.8 (issue #85), copied from commit `692aee3` (unchanged at `849efd5`). Only the heading levels are lowered so they nest under this appendix, as in Appendix A. The v2.7 revision history is still in §7.

### Traceability Matrix (v2.7)


> **Version:** 2.7 | **Last Updated:** 2026-12-09 | **Author:** `@Khwanklao` | **Reviewer:** `@TeekhathatTT`  
> **Release Candidate:** `v2.1-rc1` (`7db98f2`, Cloud Run revision `qms-00008-zft`, PR #75)  
> **Prior Accepted Releases:** `v2.0` (`096ab1f`, `qms-00007-vf8`, Sprint 2 F-07–F-10) · `1f34952` (`qms-00006-6bj`, Lab 7 BR-06) · `sprint1-accepted` (`e304cd9`, `qms-00005-5kz`, Sprint 1 baseline)

This matrix maps every functional requirement (`FR-01`–`FR-32`), business rule (`BR-01`–`BR-33`), non-functional requirement (`NFR-01`–`NFR-13`), and acceptance criterion (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`) to its responsible feature, sprint, planned test IDs, actual test file(s), and verified execution result & release version. Unexecuted or planned tests are explicitly labelled `planned` / `Not run` and are never marked passed. See [change-register.md](./change-register.md) for Lab 5–7 defects, changes, and approved baseline revisions.

---

#### 1. Sprint 1 Baseline & Lab 7 BR-06 Traceability

Candidate regression at `13ad8df` (tree identical to `v2.1-rc1` `7db98f2`): **298/298 server tests (22 files)**, **148/148 client tests (10 files)**, **26/26 Playwright E2E Chromium**, and **24/24 live post-deploy journeys** on `qms-00008-zft` (including J1 Sprint 1 continuity).

##### 1.1 Functional Requirements (`FR-01`–`FR-13`)

| Requirement | Feature(s) | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-01 | F-02 | 1 | AC-01, AC-02 | AUTH-001, AUTH-002, AUTH-004, SEC-001 | `server/tests/auth.test.ts`, `server/tests/seed.test.ts`, `server/tests/config.test.ts`, `client/src/test/auth.test.tsx` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-02 | F-02 | 1 | AC-01, AC-03 | AUTH-003, AUTH-005 | `server/tests/auth.test.ts`, `server/tests/csrf.test.ts`, `client/src/test/auth.test.tsx`, `e2e/tests/authorization.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-03 | F-02, F-05 | 1 | AC-03, AC-04, AC-05 | RBAC-001–RBAC-004 | `server/tests/rbac-middleware.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-04 | F-03 | 1 | AC-06 | QUEUE-001 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `e2e/tests/customer-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-05 | F-04 | 1 | AC-07, AC-08 | QUEUE-002 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `e2e/tests/customer-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; J1.1) |
| FR-06 | F-03 | 1 | AC-08, AC-09 | NUMBER-001, NUMBER-002, CONCURRENCY-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-07 | F-04 | 1 | AC-10 | QUEUE-006, RBAC-005 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/entryDetail.test.tsx`, `e2e/tests/authorization.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; J1.5) |
| FR-08 | F-05 | 1 | AC-04, AC-11 | RBAC-004, QUEUE-007 | `server/tests/operator-workflow.test.ts`, `client/src/test/operator.test.tsx`, `e2e/tests/operator-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-09 | F-05 | 1 | AC-11, AC-12, AC-13 | FLOW-001–FLOW-003, CONCURRENCY-003 | `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/operator-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; J1.2) |
| FR-10 | F-05 | 1 | AC-14 | FLOW-004, FLOW-005 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; J1.3) |
| FR-11 | F-05 | 1 | AC-15 | FLOW-006, FLOW-007 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; J1.4) |
| FR-12 | F-03, F-04, F-05 | 1 (+ Lab 7) | AC-07, AC-13, AC-16; CR51-AC1–CR51-AC4 | API-001, QUEUE-003, QUEUE-004, QUEUE-008–QUEUE-011, FLOW-005, FLOW-007, CONCURRENCY-004, CONCURRENCY-005, UI-002 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `client/src/test/customer.test.tsx` | **Passed** (`sprint1-accepted` `e304cd9`; Lab 7 `1f34952` / `qms-00006-6bj`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| FR-13 | F-01, F-04, F-05 | 1 | AC-08, AC-15 | QUEUE-002, FLOW-002, FLOW-004, FLOW-006, REL-001 | `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/nfr/rel-001.ts` | **Passed** (`sprint1-accepted` `e304cd9`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`; END) |

F-06 is the cross-cutting verification responsibility for this baseline.

##### 1.2 Sprint 1 & Lab 7 Business Rules (`BR-01`–`BR-12`)

| Requirement | Feature(s) | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| BR-01 (rev. 5.0 priority-aware FIFO) | F-05, F-10 | 1 → 2 | AC-11, AC-12, AC-47 | QUEUE-007, FLOW-001, FLOW-002, PRIO-001, PRIO-003, PRIO-004 | `server/tests/operator-workflow.test.ts`, `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts` | **Passed** (`e304cd9`; `v2.0` `096ab1f`; `v2.1-rc1` `7db98f2`) |
| BR-02 | F-03 | 1 | AC-08, AC-09 | NUMBER-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |
| BR-03 | F-01, F-03 | 1 | AC-09 | NUMBER-002, CONCURRENCY-001 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |
| BR-04 | F-03 | 1 | AC-08, AC-09 | NUMBER-001 | `server/tests/seed.test.ts`, `server/tests/queue-registration.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |
| BR-05 (rev. 3.0) | F-04, F-07, F-08 | 1 → 2 | AC-07, AC-08, AC-21, AC-30 | QUEUE-003, QUEUE-005, CONCURRENCY-002, CANCEL-010, CANCEL-011, NOSHOW-009 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **Passed** (`e304cd9`; `v2.0` `096ab1f`; `v2.1-rc1` `7db98f2`) |
| BR-06 (Lab 7 #51, max 2 active entries) | F-04, F-08 | Lab 7 → 2 | AC-07, CR51-AC1–CR51-AC4, AC-45 | QUEUE-008–QUEUE-011, CONCURRENCY-005, UI-002, NOSHOW-021–NOSHOW-023 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | **Passed** (Lab 7 `bfa2464` / `1f34952` / `qms-00006-6bj`; F-08 `4c6c7a7` / `v2.0`; `v2.1-rc1` `7db98f2`) |
| BR-07 | F-02, F-04, F-05 | 1 | AC-04, AC-05, AC-10 | RBAC-004, RBAC-005, QUEUE-006 | `server/tests/rbac-middleware.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |
| BR-08 | F-03, F-04 | 1 | AC-06, AC-07 | QUEUE-001, QUEUE-004 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`; note: Lab 6 `#66` fixed on `sprint1-staging` in PR #69, `main` unaffected) |
| BR-09 (rev. 3.0) | F-05, F-07, F-08 | 1 → 2 | AC-12, AC-14–AC-16, AC-18, AC-26, AC-29 | FLOW-002, FLOW-004–FLOW-007, CANCEL-001, CANCEL-003, NOSHOW-001, NOSHOW-003, NOSHOW-007, NOSHOW-020 | `server/tests/operator-workflow.test.ts`, `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **Passed** (`e304cd9`; `v2.0` `096ab1f`; `v2.1-rc1` `7db98f2`) |
| BR-10 (rev. 4.0 note) | F-05, F-09 | 1 → 2 | AC-13, AC-39 | FLOW-003, COUNTER-008, COUNTER-009, COUNTER-019 | `server/tests/operator-workflow.test.ts`, `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | **Passed** (`e304cd9`; `v2.0` `096ab1f`; `v2.1-rc1` `7db98f2`) |
| BR-11 | F-05 | 1 | AC-14, AC-15 | FLOW-002, FLOW-004, FLOW-006 | `server/tests/operator-workflow.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |
| BR-12 | F-01, F-03, F-05 | 1 | AC-09, AC-12, AC-16 | NUMBER-002, CONCURRENCY-001, CONCURRENCY-003, CONCURRENCY-004 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts` | **Passed** (`e304cd9`; `v2.1-rc1` `7db98f2`) |

##### 1.3 Non-Functional Requirements (`NFR-01`–`NFR-13`)

| Requirement | Feature(s) | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| NFR-01 (password hashing & no secret leaks) | F-02; F-06 verifies | 1 | NFR-01 (AC-01, AC-02) | SEC-001, AUTH-001, AUTH-002, AUTH-004 | `server/tests/auth.test.ts`, `server/tests/seed.test.ts`, `server/tests/config.test.ts` | **Passed** (`e304cd9`; RC1 `13ad8df` / `v2.1-rc1`) |
| NFR-02 (server-side RBAC & CSRF) | F-02, F-05; F-06 verifies | 1–3 | NFR-02 (AC-03–AC-05, AC-19, AC-27, AC-37, AC-50, AC-60) | SEC-002, AUTH-003, AUTH-005, RBAC-001–RBAC-004, CANCEL-004–007, NOSHOW-004–005, COUNTER-004–005, PRIO-008–009, ANALYTICS-007 | `server/tests/csrf.test.ts`, `server/tests/join-csrf.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `server/tests/f09-multi-counter.test.ts`, `server/tests/f10-priority-queue.test.ts`, `server/tests/f11-analytics.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | **Passed** (`e304cd9`; `v2.0`; RC1 `13ad8df` / `v2.1-rc1`) |
| NFR-03 (concurrency integrity) | F-01, F-03, F-05, F-07–F-10 | 1–2 | NFR-03 (AC-09, AC-12, AC-23, AC-32, AC-40, AC-45, AC-51) | CONCURRENCY-001–005, CANCEL-014, CANCEL-020, NOSHOW-012–014, NOSHOW-022, COUNTER-010–011, PRIO-010–011 | `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `server/tests/f09-multi-counter.test.ts`, `server/tests/f10-priority-queue.test.ts` | **Passed** (`e304cd9`; `1f34952`; `v2.0`; RC1 `13ad8df` / `v2.1-rc1`; note: `NOSHOW-014` "return wins" branch not observed in 20 rounds) |
| NFR-04 (local p95 performance: read ≤ 500 ms, mutation ≤ 1,000 ms) | F-03–F-05, F-07–F-11 | 1–3 | NFR-04 (AC-44, AC-53, AC-61) | PERF-001, PERF-S2-001–004, PERF-S3-001 (planned: PERF-S3-002 for F-12) | `server/tests/nfr/perf-001.ts`, `server/tests/nfr/perf-s2-001-cancel.ts`, `server/tests/nfr/perf-s2-002-no-show.ts`, `server/tests/nfr/perf-s2-003-multi-counter.ts`, `server/tests/nfr/perf-s2-004-priority.ts`, `server/tests/nfr/perf-s3-001-analytics.ts` | **Passed locally** (`PERF-001`: read ≤ 109.7 ms, mut ≤ 257.9 ms; `S2-001`: cancel 16.4 ms; `S2-002`: no-show 30.4 / recover 41.7 ms; `S2-003`: call-next 94.6 / list 103.9 ms; `S2-004`: priority 35.2 / call-next 60.4 / list 136.2 ms; `S3-001`: analytics 22.0 ms). **Not measured on Cloud Run / Cloud SQL; `PERF-S3-002` planned.** |
| NFR-05 (commit durability) | F-01, F-05, F-07–F-10 | 1–2 | NFR-05 (AC-08, AC-15, AC-23, AC-32, AC-36, AC-40, AC-48, AC-51) | REL-001, Check C-05, RC1 END | `server/tests/nfr/rel-001.ts`, `docs/labs/lab-05/deployment.md` §12, `docs/sprints/sprint-3/evidence/rc1-postdeploy.txt` | **Passed** (`REL-001` WAL crash recovery PASS; C-05 redeploy & restart PASS; `v2.1-rc1` END 15 history rows persisted across `qms-00007-vf8` → `qms-00008-zft`) |
| NFR-06 (360 px & 1280 px responsive, no horizontal overflow) | F-04, F-05, F-07–F-11 | 1–3 | NFR-06 (AC-24, AC-33, AC-42, AC-43, AC-54, AC-55, AC-62) | UI-001, CANCEL-019, NOSHOW-019, COUNTER-018, PRIO-018, ANALYTICS-012 | `e2e/tests/responsive.spec.ts`, `e2e/tests/f07-cancellation.spec.ts`, `e2e/tests/f08-no-show.spec.ts`, `e2e/tests/f09-multi-counter.spec.ts`, `e2e/tests/f10-priority-queue.spec.ts`, `e2e/tests/f11-analytics.spec.ts` | **Passed (Chromium)** (`13ad8df` / `v2.1-rc1` `7db98f2`; Sprint 1 `UI-001` also passed Firefox/WebKit; Sprint 2–3 Firefox/WebKit **not run**, deferred to F-13) |
| NFR-07 (reproducible local setup & seed) | F-01, F-09 | 1–2 | NFR-07 (AC-44, AC-82) | SETUP-001, COUNTER-013 | `server/tests/seed.test.ts`, `server/tests/f09-multi-counter.test.ts` | **Passed** (`e304cd9`; `v2.0` `096ab1f`; `v2.1-rc1` `7db98f2`; `AC-82` final check planned for F-13) |
| NFR-08 (role workflows & privacy isolation) | F-02, F-04, F-05, F-07–F-11 | 1–3 | NFR-08 | QUEUE-006, RBAC-004, RBAC-005, FLOW-009, FLOW-010, F-07–F-11 E2E | `e2e/tests/customer-flow.spec.ts`, `e2e/tests/operator-flow.spec.ts`, `e2e/tests/authorization.spec.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/f07..f11*.spec.ts` | **Passed** (`e304cd9`; `v2.0`; RC1 `13ad8df` / `v2.1-rc1` `7db98f2`) |
| NFR-09 (HTTP security headers & zero CSP violations) | F-13 | 3 | AC-73 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts`, `e2e/tests/f13-csp.spec.ts` | **Tested** on 2026-12-04 (`feature/final/f13-security`, issue #82: HARD-001 6/6, HARD-002 2/2 Chromium; not merged or released) |
| NFR-10 (login throttling `429 RATE_LIMITED`) | F-13 | 3 | AC-75 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts`, `client/src/test/f13-loginThrottle.test.tsx` | **Tested** on 2026-12-05 (`feature/final/f13-security`, issue #82: HARD-004/005 7/7, HARD-006 3/3; not merged or released) |
| NFR-11 (WCAG 2.1 AA automated axe scan) | F-13 | 3 | AC-76 | HARD-007 | `e2e/tests/f13-a11y.spec.ts` | **Tested** on 2026-12-05 (`feature/final/f13-quality`, issue #83: 9/9 screens × 360/1280 px across Chromium, Firefox, WebKit; 0 serious/critical; not merged or released) |
| NFR-12 (full E2E on Chromium, Firefox, WebKit) | F-13 | 3 | AC-77 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`) | **Tested** on 2026-12-05 (`feature/final/f13-quality`, issue #83: Chromium 38/38, Firefox 38/38, WebKit 38/38 — 114/114 passed, 0 failed, 0 skipped; not merged or released) |
| NFR-13 (JSON access logs, ≥ 7-day backups, ≤ 10 min rollback) | F-13 | 3 | AC-74, AC-80, AC-81 | HARD-003, HARD-011, HARD-012 | `server/tests/f13-access-log.test.ts`, `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt` (`HARD-011` planned) | **Partially tested** on 2026-12-05: AC-74 (`HARD-003` 4/4, branch `feature/final/f13-quality`, issue #83) and AC-81 (`HARD-012` GCP rehearsal, issue #80) are **Tested**; AC-80 (`HARD-011` release deploy) remains **Planned** for `v3.0` |

---

#### 2. Sprint 2 Traceability (`F-07`–`F-10`, Released in `v2.0` `096ab1f` / `qms-00007-vf8`, Carried in `v2.1-rc1` `7db98f2`)

##### 2.1 F-07 Customer Cancellation (`FR-14`, `BR-13`–`BR-14`, `AC-17`–`AC-24`)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-14 | F-07 | 2 | AC-17–AC-24 | CANCEL-001–CANCEL-020 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | **Passed** (`61e9daf` → `v2.0` `096ab1f` → `v2.1-rc1` `7db98f2`; J2 PASS) |
| BR-13 | F-07 | 2 | AC-18–AC-20 | CANCEL-001, CANCEL-003–CANCEL-009 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts` | **Passed** (`61e9daf` → `v2.0` → `v2.1-rc1`) |
| BR-14 | F-07 | 2 | AC-17, AC-22, AC-23 | CANCEL-002, CANCEL-012–CANCEL-015, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | **Passed** (`61e9daf` → `v2.0` → `v2.1-rc1`) |
| NFR-04 (F-07) | F-07 | 2 | NFR-04 (AC-17, AC-21, AC-22) | PERF-S2-001 | `server/tests/nfr/perf-s2-001-cancel.ts` | **Passed locally** (cancel p95 `16.4 ms`, worst read `47.0 ms`; `perf-s2-001.txt`) |
| Regression (Sprint 1) | F-06 | 2 | AC-01–AC-16 | REG-S2-001 | Existing Sprint 1 server/client/E2E suites | **Passed** (`61e9daf` → `v2.1-rc1`) |

##### 2.2 F-08 No-Show Handling and Recovery (`FR-15`–`FR-16`, `BR-15`–`BR-17`, `AC-25`–`AC-34`, `AC-45`)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-15 | F-08 | 2 | AC-25–AC-27, AC-31–AC-33 | NOSHOW-001–004, NOSHOW-011–012, NOSHOW-015, NOSHOW-017, NOSHOW-019–020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **Passed** (`37fd6c0` → `v2.0` `096ab1f` → `v2.1-rc1` `7db98f2`; J3 PASS) |
| FR-16 | F-08 | 2 | AC-27–AC-30, AC-32–AC-33, AC-45 | NOSHOW-001, NOSHOW-005–010, NOSHOW-013–015, NOSHOW-017, NOSHOW-019, NOSHOW-021–023 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **Passed** (`37fd6c0` & `4c6c7a7` → `v2.0` `096ab1f` → `v2.1-rc1` `7db98f2`; J3 PASS) |
| BR-15 | F-08 | 2 | AC-25–AC-27 | NOSHOW-001–004, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | **Passed** (`37fd6c0` → `v2.0` → `v2.1-rc1`) |
| BR-16 (rev. 4.5 + BR-06) | F-08, Lab 7 | 2 | AC-27–AC-30, AC-45 | NOSHOW-001, NOSHOW-005–009, NOSHOW-021–023 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | **Passed** (`37fd6c0` & `4c6c7a7` → `v2.0` → `v2.1-rc1`) |
| BR-17 | F-08 | 2 | AC-25, AC-28–AC-29, AC-31, AC-34 | NOSHOW-002, NOSHOW-006–008, NOSHOW-011, NOSHOW-016, NOSHOW-018 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | **Passed** (`37fd6c0` → `v2.0` → `v2.1-rc1`) |
| NFR-04 (F-08) | F-08 | 2 | NFR-04 (AC-25, AC-28, AC-31) | PERF-S2-002 | `server/tests/nfr/perf-s2-002-no-show.ts` | **Passed locally** (no-show p95 `30.4 ms`, recover `41.7 ms`, list `117.4 ms`; `perf-s2-002.txt`) |
| Regression (Sprint 1 + F-07) | F-06 | 2 | AC-01–AC-24 | REG-S2-002 | Existing Sprint 1 & F-07 suites | **Passed** (`37fd6c0` → `v2.1-rc1`) |

##### 2.3 F-09 Multi-Counter Support (`FR-17`–`FR-19`, `BR-18`–`BR-20`, `AC-35`–`AC-44`)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-17 | F-09 | 2 | AC-35–AC-37, AC-42 | COUNTER-001–005, COUNTER-014, COUNTER-016, COUNTER-018–019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **Passed** (`bae2d3d` → `v2.0` `096ab1f` → `v2.1-rc1` `7db98f2`; J4 PASS) |
| FR-18 | F-09 | 2 | AC-37–AC-42 | COUNTER-001, COUNTER-005–012, COUNTER-014, COUNTER-016–019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **Passed** (`bae2d3d` → `v2.0` → `v2.1-rc1`; J4 PASS) |
| FR-19 | F-09 | 2 | AC-38, AC-42–AC-44 | COUNTER-006, COUNTER-014–019 | `server/tests/f09-multi-counter.test.ts`, `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | **Passed** (`bae2d3d` → `v2.0` → `v2.1-rc1`; J4.2 PASS) |
| BR-18 | F-09 | 2 | AC-35–AC-37 | COUNTER-001–005, COUNTER-013 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | **Passed** (`bae2d3d` → `v2.0` → `v2.1-rc1`) |
| BR-19 (rev. 4.1 / 5.0) | F-09 | 2 | AC-38–AC-40 | COUNTER-001, COUNTER-006–011 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | **Passed** (`bae2d3d` → `v2.0` → `v2.1-rc1`) |
| BR-20 (rev. 4.3 composite FK) | F-09 | 2 | AC-38, AC-41 | COUNTER-006, COUNTER-009, COUNTER-012–013 | `server/tests/f09-multi-counter.test.ts` | **Passed** (`bae2d3d` → `v2.0` → `v2.1-rc1`) |
| NFR-04 (F-09) | F-09 | 2 | AC-44 (NFR-04) | PERF-S2-003 | `server/tests/nfr/perf-s2-003-multi-counter.ts` | **Passed locally** (counters `12.9 ms`, toggle `25.3 ms`, call-next `94.6 ms`, list `103.9 ms`, detail `24.5 ms`; `perf-s2-003.txt`) |
| Regression (Sprint 1 + F-07 + F-08) | F-06 | 2 | AC-01–AC-34, AC-44 | REG-S2-003, COUNTER-019 | Existing server/client/E2E suites + `e2e/tests/f09-multi-counter.spec.ts` | **Passed** (`bae2d3d` → `v2.1-rc1`) |

##### 2.4 F-10 Priority Queue Policy (`FR-20`–`FR-22`, `BR-01` rev. 5.0, `BR-21`–`BR-23`, `AC-46`–`AC-55`)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-20 | F-10 | 2 | AC-46, AC-48–AC-50 | PRIO-001–002, PRIO-005–009, PRIO-014, PRIO-016–017 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | **Passed** (`a286f9b` → `v2.0` `096ab1f` → `v2.1-rc1` `7db98f2`; J5 PASS) |
| FR-21 | F-10 | 2 | AC-47, AC-51–AC-53 | PRIO-001, PRIO-003–004, PRIO-010–013, PRIO-016–017, PERF-S2-004 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts`, `server/tests/nfr/perf-s2-004-priority.ts` | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`; J5.4–J5.7 PASS) |
| FR-22 | F-10 | 2 | AC-46, AC-54–AC-55 | PRIO-002, PRIO-014–018 | `server/tests/f10-priority-queue.test.ts`, `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`) |
| BR-21 (rev. 5.1) | F-04, F-10 | 2 | AC-46, AC-50 | PRIO-002, PRIO-008–009 | `server/tests/f10-priority-queue.test.ts` | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`; J5.1–J5.2 PASS) |
| BR-22 (rev. 5.1) | F-10 | 2 | AC-48–AC-50 | PRIO-001, PRIO-005–008 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts` | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`; J5.3, J5.6 PASS) |
| BR-23 (rev. 5.1) | F-07–F-10 | 2 | AC-46–AC-47, AC-51–AC-53 | PRIO-002–004, PRIO-010–013 | `server/tests/f10-priority-queue.test.ts` | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`) |
| NFR-04 (F-10) | F-10 | 2 | AC-53 (NFR-04) | PERF-S2-004 | `server/tests/nfr/perf-s2-004-priority.ts` | **Passed locally** (priority `35.2 ms`, call-next `60.4 ms`, list `136.2 ms`, aheadCount `25.7 ms`; `perf-s2-004.txt`) |
| Regression (Sprint 1 + Lab 7 + F-07–F-09) | F-06 | 2 | AC-01–AC-45, AC-55 | REG-S2-004 | All existing server/client/E2E suites | **Passed** (`a286f9b` → `v2.0` → `v2.1-rc1`) |

---

#### 3. Sprint 3 Traceability (`F-11` Released in `v2.1-rc1`; `F-12` & `F-13` Planned)

##### 3.1 F-11 Operational Analytics (`FR-23`–`FR-24`, `BR-24`–`BR-26`, `AC-56`–`AC-62`) — Accepted in `v2.1-rc1`

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-23 | F-11 | 3 | AC-56–AC-61 | ANALYTICS-001–ANALYTICS-009, PERF-S3-001 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts`, `server/tests/nfr/perf-s3-001-analytics.ts` | **Passed** (`e2ea189`; accepted in `v2.1-rc1` `7db98f2` / `qms-00008-zft`, J6.1–J6.4 PASS) |
| FR-24 | F-11 | 3 | AC-62 | ANALYTICS-010–ANALYTICS-012, REG-S3-001 | `client/src/test/f11-analytics.test.tsx`, `e2e/tests/f11-analytics.spec.ts` | **Passed** (`e2ea189`; accepted in `v2.1-rc1` `7db98f2` / `qms-00008-zft`) |
| BR-24 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-002–ANALYTICS-004, ANALYTICS-009 | `server/tests/f11-analytics.test.ts` | **Passed** (`e2ea189` → `v2.1-rc1` `7db98f2`) |
| BR-25 | F-11 | 3 | AC-56, AC-57 | ANALYTICS-001, ANALYTICS-002, ANALYTICS-004 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | **Passed** (`e2ea189` → `v2.1-rc1` `7db98f2`) |
| BR-26 | F-11 | 3 | AC-58–AC-60 | ANALYTICS-001, ANALYTICS-005–ANALYTICS-008 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | **Passed** (`e2ea189` → `v2.1-rc1` `7db98f2`; J6.2–J6.4 PASS) |
| NFR-04 (F-11) | F-11 | 3 | AC-61 | PERF-S3-001 | `server/tests/nfr/perf-s3-001-analytics.ts` | **Passed locally** (`e2ea189`, 31-day / 1,000-entry p95 `22.0 ms` ≤ 500 ms; `perf-s3-001.txt`) |

##### 3.2 F-12 Advance Appointment Booking (`FR-25`–`FR-30`, `BR-27`–`BR-32`, `AC-63`–`AC-72`) — Planned (Contract v1.0 Only)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| FR-25, BR-27 | F-12 | 3 | AC-63, AC-64 | APPT-002–APPT-005 | `server/tests/f12-appointment-booking.test.ts` | **Tested** at `52dcfb0` (branch, issue #78; not merged or released) |
| FR-26, BR-28 | F-12 | 3 | AC-65 | APPT-006 | `server/tests/f12-appointment-booking.test.ts` | **Tested** at `52dcfb0` (branch, issue #78; not merged or released) |
| FR-27, BR-28, BR-29 | F-12 | 3 | AC-66, AC-67, AC-71 | APPT-001, APPT-007–APPT-010, APPT-020 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **Tested** at `52dcfb0` (branch, issue #78; not merged or released) |
| FR-28, BR-30, BR-32 | F-12 | 3 | AC-68, AC-70 | APPT-001, APPT-011, APPT-015 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | **Tested** at `52dcfb0` (branch, issue #78; not merged or released) |
| FR-29, BR-31, BR-21 (rev. 6.0 note) | F-10, F-12 | 3 | AC-69, AC-71 | APPT-012–APPT-014, APPT-016, APPT-017 | `server/tests/f12-appointment-booking.test.ts` | **Tested** at `52dcfb0` (branch, issue #78; not merged or released) |
| FR-30, NFR-04 (F-12) | F-12 | 3 | AC-72, NFR-04 | APPT-018, APPT-019, PERF-S3-002 | `client/src/test/f12-booking.test.tsx`, `e2e/tests/f12-booking.spec.ts`; PERF-S3-002 not yet created | **Tested** AC-72 at `f97520c` (branch, issue #79; not merged); PERF-S3-002 **Planned** (not run) |

##### 3.3 F-13 Product Hardening & Launch Readiness (`FR-31`–`FR-32`, `BR-33`, `NFR-09`–`NFR-13`, `AC-73`–`AC-82`) — Planned (Contract v1.0 Only)

| Requirement | Feature | Sprint | AC / NFR | Planned Test ID(s) | Actual Test File(s) | Result & Version |
|---|---|---|---|---|---|---|
| NFR-09 | F-13 | 3 | AC-73 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts`, `e2e/tests/f13-csp.spec.ts` | **Tested** on 2026-12-04 (branch `feature/final/f13-security`, issue #82; not merged or released) |
| NFR-13, BR-33 | F-13 | 3 | AC-74, AC-81 | HARD-003, HARD-012 | `server/tests/f13-access-log.test.ts`, `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt` | **Tested** on 2026-12-05 (AC-74: HARD-003 4/4 on branch `feature/final/f13-quality`, issue #83; AC-81: HARD-012 GCP rehearsal on 2026-12-04, issue #80; AC-80 under NFR-13 remains **Planned** for `v3.0`; not merged or released) |
| FR-31, NFR-10, BR-33 | F-13 | 3 | AC-75 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts`, `client/src/test/f13-loginThrottle.test.tsx` | **Tested** on 2026-12-04 (branch `feature/final/f13-security`, issue #82; not merged or released; `BR-33` log hygiene verified under `AC-74` / issue #83) |
| NFR-11 | F-13 | 3 | AC-76 | HARD-007 | `e2e/tests/f13-a11y.spec.ts` | **Tested** on 2026-12-05 (branch `feature/final/f13-quality`, issue #83: HARD-007 9/9 screens × 360/1280 px across Chromium/Firefox/WebKit; not merged or released) |
| NFR-12 | F-13 | 3 | AC-77 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`) | **Tested** on 2026-12-05 (branch `feature/final/f13-quality`, issue #83: HARD-008 Chromium 38/38, Firefox 38/38, WebKit 38/38 — 114/114 passed, 0 skipped; not merged or released) |
| FR-32 | F-13 | 3 | AC-78–AC-82 | HARD-009–HARD-012 | `—` *(planned for Final Release `v3.0`, 13 Dec)* | **Planned** (contract v1.0 `fba2e2f`; not run) |

---

#### 4. Master Per-Acceptance-Criterion Status Matrix (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`)

Audit verified: **zero duplicate AC rows** across `AC-01`–`AC-82` (including `AC-51`–`AC-55`) and `CR51-AC1`–`CR51-AC4`.

| AC | Feature | Sprint | Planned Test ID(s) | Actual Test File(s) | Implemented? | Executed? | Passed? | Release / Version |
|---|---|---|---|---|---|---|---|---|
| AC-01 | F-02 | 1 | AUTH-001–003 | `server/tests/auth.test.ts`, `client/src/test/auth.test.tsx` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-02 | F-02 | 1 | AUTH-004 | `server/tests/auth.test.ts`, `client/src/test/auth.test.tsx` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-03 | F-02 | 1 | AUTH-005, RBAC-001–003 | `server/tests/auth.test.ts`, `server/tests/integration-sprint1.test.ts`, `e2e/tests/authorization.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-04 | F-02, F-05 | 1 | RBAC-004, QUEUE-007 | `server/tests/rbac-middleware.test.ts`, `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-05 | F-02, F-05 | 1 | RBAC-001–004 | `server/tests/integration-sprint1.test.ts`, `client/src/test/integration-guards.test.tsx`, `e2e/tests/authorization.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-06 | F-03 | 1 | QUEUE-001 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-07 | F-04 | 1 | QUEUE-002–004, QUEUE-008 | `server/tests/queue-registration.test.ts`, `server/tests/foundation.test.ts`, `e2e/tests/customer-flow.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-08 | F-03, F-04 | 1 | QUEUE-002, QUEUE-005, NUMBER-001 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-09 | F-03 | 1 | NUMBER-001–002, CONCURRENCY-001 | `server/tests/queue-registration.test.ts`, `server/tests/integration-sprint1.test.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-10 | F-04 | 1 | QUEUE-006, RBAC-005 | `server/tests/queue-registration.test.ts`, `client/src/test/entryDetail.test.tsx`, `e2e/tests/authorization.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-11 | F-05 | 1 | QUEUE-007, FLOW-001 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-12 | F-05 | 1 | FLOW-001–002, CONCURRENCY-003 | `server/tests/operator-workflow.test.ts`, `server/tests/integration-sprint1.test.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-13 | F-05 | 1 | FLOW-003 | `server/tests/operator-workflow.test.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-14 | F-05 | 1 | FLOW-004–005 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-15 | F-05 | 1 | FLOW-006–007 | `server/tests/operator-workflow.test.ts`, `e2e/tests/operator-flow.spec.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| AC-16 | F-03–F-05 | 1 | API-001, QUEUE-003–004, FLOW-005, FLOW-007, CONCURRENCY-004 | `server/tests/foundation.test.ts`, `server/tests/queue-registration.test.ts`, `server/tests/operator-workflow.test.ts` | Yes | Yes | Yes | `sprint1-accepted` (`e304cd9`) → `v2.1-rc1` (`7db98f2`) |
| CR51-AC1 | F-04 | Lab 7 | QUEUE-008, CONCURRENCY-005 | `server/tests/queue-registration.test.ts` | Yes | Yes | Yes | Lab 7 `1f34952` (`qms-00006-6bj`) → `v2.1-rc1` (`7db98f2`) |
| CR51-AC2 | F-04 | Lab 7 | QUEUE-009, CONCURRENCY-005, UI-002 | `server/tests/queue-registration.test.ts`, `client/src/test/customer.test.tsx` | Yes | Yes | Yes | Lab 7 `1f34952` (`qms-00006-6bj`) → `v2.1-rc1` (`7db98f2`) |
| CR51-AC3 | F-04 | Lab 7 | QUEUE-010 | `server/tests/queue-registration.test.ts` | Yes | Yes | Yes | Lab 7 `1f34952` (`qms-00006-6bj`) → `v2.1-rc1` (`7db98f2`) |
| CR51-AC4 | F-04 | Lab 7 | QUEUE-011 | `server/tests/queue-registration.test.ts` | Yes | Yes | Yes | Lab 7 `1f34952` (`qms-00006-6bj`) → `v2.1-rc1` (`7db98f2`) |
| AC-17 | F-07 | 2 | CANCEL-002, CANCEL-015, CANCEL-017 | `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-18 | F-07 | 2 | CANCEL-001, CANCEL-003, CANCEL-018 | `server/tests/f07-cancel-rule.test.ts`, `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-19 | F-07 | 2 | CANCEL-004–CANCEL-008 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-20 | F-07 | 2 | CANCEL-009 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-21 | F-07 | 2 | CANCEL-010, CANCEL-011, CANCEL-017 | `server/tests/f07-customer-cancellation.test.ts`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-22 | F-07 | 2 | CANCEL-012, CANCEL-013 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-23 | F-07 | 2 | CANCEL-014, CANCEL-020 | `server/tests/f07-customer-cancellation.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-24 | F-07 | 2 | CANCEL-016–CANCEL-019 | `client/src/test/f07-leaveQueue.test.tsx`, `e2e/tests/f07-cancellation.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-25 | F-08 | 2 | NOSHOW-002, NOSHOW-017 | `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-26 | F-08 | 2 | NOSHOW-001, NOSHOW-003, NOSHOW-020 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-27 | F-08 | 2 | NOSHOW-004, NOSHOW-005 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-28 | F-08 | 2 | NOSHOW-006, NOSHOW-017 | `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-29 | F-08 | 2 | NOSHOW-001, NOSHOW-007–008, NOSHOW-017 | `server/tests/f08-no-show-rule.test.ts`, `server/tests/f08-no-show-recovery.test.ts`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-30 | F-08 | 2 | NOSHOW-009, NOSHOW-010 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-31 | F-08 | 2 | NOSHOW-011 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-32 | F-08 | 2 | NOSHOW-012–NOSHOW-014 | `server/tests/f08-no-show-recovery.test.ts` | Yes | Yes | Yes *(see §6 note on NOSHOW-014)* | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-33 | F-08 | 2 | NOSHOW-015, NOSHOW-017, NOSHOW-019 | `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-34 | F-08 | 2 | NOSHOW-016, NOSHOW-018 | `client/src/test/f08-noShow.test.tsx`, `e2e/tests/f08-no-show.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-35 | F-09 | 2 | COUNTER-002, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-36 | F-09 | 2 | COUNTER-003, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-37 | F-09 | 2 | COUNTER-001, COUNTER-004, COUNTER-005 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-38 | F-09 | 2 | COUNTER-006, COUNTER-008, COUNTER-016 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-39 | F-09 | 2 | COUNTER-001, COUNTER-007–009, COUNTER-016–017, COUNTER-019 | `server/tests/f09-counter-rule.test.ts`, `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-40 | F-09 | 2 | COUNTER-010, COUNTER-011 | `server/tests/f09-multi-counter.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-41 | F-09 | 2 | COUNTER-012, COUNTER-013, COUNTER-017 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-42 | F-09 | 2 | COUNTER-014, COUNTER-016–019 | `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-43 | F-09 | 2 | COUNTER-015–COUNTER-019 | `client/src/test/f09-multiCounter.test.tsx`, `e2e/tests/f09-multi-counter.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-44 | F-09 | 2 | COUNTER-013, COUNTER-019, PERF-S2-003, REG-S2-003 | `server/tests/f09-multi-counter.test.ts`, `e2e/tests/f09-multi-counter.spec.ts`, `server/tests/nfr/perf-s2-003-multi-counter.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-45 | F-08 (BR-06) | 2 | NOSHOW-021–NOSHOW-023 | `server/tests/f08-no-show-recovery.test.ts`, `client/src/test/f08-noShow.test.tsx` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-46 | F-10 | 2 | PRIO-002, PRIO-009, PRIO-016 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-47 | F-10 | 2 | PRIO-001, PRIO-003–004, PRIO-016 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-48 | F-10 | 2 | PRIO-005, PRIO-016 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-49 | F-10 | 2 | PRIO-001, PRIO-006–007, PRIO-017 | `server/tests/f10-priority-rule.test.ts`, `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-50 | F-10 | 2 | PRIO-007–PRIO-009 | `server/tests/f10-priority-queue.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-51 | F-10 | 2 | PRIO-010, PRIO-011 | `server/tests/f10-priority-queue.test.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-52 | F-10 | 2 | PRIO-012, PRIO-017 | `server/tests/f10-priority-queue.test.ts`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-53 | F-10 | 2 | PRIO-013, PERF-S2-004 | `server/tests/f10-priority-queue.test.ts`, `server/tests/nfr/perf-s2-004-priority.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-54 | F-10 | 2 | PRIO-014, PRIO-016–018 | `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-55 | F-10 | 2 | PRIO-015–016, PRIO-018, REG-S2-004 | `client/src/test/f10-priorityQueue.test.tsx`, `e2e/tests/f10-priority-queue.spec.ts` | Yes | Yes | Yes | `v2.0` (`096ab1f`) → `v2.1-rc1` (`7db98f2`) |
| AC-56 | F-11 | 3 | ANALYTICS-001–002, ANALYTICS-009 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-57 | F-11 | 3 | ANALYTICS-003–004, ANALYTICS-009 | `server/tests/f11-analytics.test.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-58 | F-11 | 3 | ANALYTICS-001, ANALYTICS-005 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-59 | F-11 | 3 | ANALYTICS-001, ANALYTICS-006 | `server/tests/f11-analytics-rule.test.ts`, `server/tests/f11-analytics.test.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-60 | F-11 | 3 | ANALYTICS-007, ANALYTICS-008 | `server/tests/f11-analytics.test.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-61 | F-11 | 3 | PERF-S3-001 | `server/tests/nfr/perf-s3-001-analytics.ts` | Yes | Yes | Yes (local p95 `22.0 ms`) | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-62 | F-11 | 3 | ANALYTICS-010–012, REG-S3-001 | `client/src/test/f11-analytics.test.tsx`, `e2e/tests/f11-analytics.spec.ts` | Yes | Yes | Yes | `v2.1-rc1` (`7db98f2` / `qms-00008-zft`) |
| AC-63 | F-12 | 3 | APPT-002–APPT-004 | `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-64 | F-12 | 3 | APPT-005 | `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-65 | F-12 | 3 | APPT-006 | `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-66 | F-12 | 3 | APPT-001, APPT-007–008, APPT-020 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-67 | F-12 | 3 | APPT-009–010, APPT-017, APPT-020 | `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-68 | F-12 | 3 | APPT-001, APPT-011 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-69 | F-12 | 3 | APPT-001, APPT-012–014 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-70 | F-12 | 3 | APPT-001, APPT-015 | `server/tests/f12-appointment-rule.test.ts`, `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-71 | F-12 | 3 | APPT-016, APPT-017 | `server/tests/f12-appointment-booking.test.ts` | Yes (branch) | Yes | Passed (`52dcfb0`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-72 | F-12 | 3 | APPT-018, APPT-019, HARD-007 | `client/src/test/f12-booking.test.tsx`, `e2e/tests/f12-booking.spec.ts`; HARD-007 not yet created | Yes (branch) | Yes (APPT-018, APPT-019) | Passed (`f97520c`); HARD-007 not run | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-73 | F-13 | 3 | HARD-001, HARD-002 | `server/tests/f13-security-headers.test.ts`, `e2e/tests/f13-csp.spec.ts` | Yes (branch) | Yes | Passed 2026-12-04 `9a6ebb6` (HARD-001 6/6, HARD-002 2/2 Chromium; `f13-security-green-run.txt`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-74 | F-13 | 3 | HARD-003 | `server/tests/f13-access-log.test.ts` | Yes (branch) | Yes | Passed 2026-12-05 `f4b0056` (HARD-003 4/4, full server 397/397; `f13-quality-green-run.txt`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-75 | F-13 | 3 | HARD-004–HARD-006 | `server/tests/f13-login-throttle.test.ts`, `client/src/test/f13-loginThrottle.test.tsx` | Yes (branch) | Yes | Passed 2026-12-05 `17ecde9` (HARD-004/005 7/7, HARD-006 3/3; `f13-security-green-run.txt`, `f13-security-concurrency-green-run.txt`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-76 | F-13 | 3 | HARD-007 | `e2e/tests/f13-a11y.spec.ts` | Yes (branch) | Yes | Passed 2026-12-05 `f4b0056` (HARD-007 9/9 screens × 360/1280 px on Chromium, Firefox, WebKit; 0 serious/critical; `f13-quality-green-run.txt`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-77 | F-13 | 3 | HARD-008 | `e2e/tests/*.spec.ts` (`npm run test:e2e:all-browsers`) | Yes (branch) | Yes | Passed 2026-12-05 `f4b0056` (HARD-008 Chromium 38/38, Firefox 38/38, WebKit 38/38 — 114/114, 0 failed, 0 skipped; `f13-quality-green-run.txt`) | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-78 | F-13 | 3 | HARD-009 | `—` *(planned)* | No (contract only) | No | Not run (planned) | Planned — due 13 Dec (`v3.0`) |
| AC-79 | F-13 | 3 | HARD-010 | `docs/sprints/sprint-3/final-uat.md` (partner UAT, #84) | Yes (`v3.0-rc1`) | Yes | Passed 2026-12-09: FeedbackLoop 16/16 PASS, ACCEPTED, on `c726514`; #66 closed | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-80 | F-13 | 3 | HARD-011 | `—` *(planned)* | No (contract only) | No | Not run (planned) | Planned — due 13 Dec (`v3.0`) |
| AC-81 | F-13 | 3 | HARD-012 | `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt` (gcloud output, timed rollback, restore) | Yes (backups on; runbook in `deployment.md` §14) | Yes | Passed 2026-12-04 on `7db98f2` / `qms-00008-zft`: rollback 8.7 s (≤ 10 min), no data loss | Tested — not yet released (due 13 Dec, `v3.0`) |
| AC-82 | F-13 | 3 | HARD-012 | `—` *(planned)* | No (contract only) | No | Not run (planned) | Planned — due 13 Dec (`v3.0`) |

*Rev. 2.2 (2026-12-02):* AC-63 to AC-71 (F-12 API) are now implemented and passed on branch commit `52dcfb0` (issue #78); they are not merged or released yet, so the totals below, which describe `v2.1-rc1`, are unchanged.

*Rev. 2.3 (2026-12-02):* AC-72 (F-12 UI) is also implemented and passed on branch commit `f97520c` (issue #79), with the same note: not merged or released, totals unchanged.

**Totals at `v2.1-rc1` (`7db98f2`):** 66 of 86 acceptance criteria (`AC-01`–`AC-62` + `CR51-AC1`–`CR51-AC4`) are **implemented, executed, and passed**; 20 acceptance criteria (`AC-63`–`AC-82`: F-12 and F-13) are **contract-only / planned (not implemented, not run)** and due 13 December 2026.

---

#### 5. Feature Inventory Status Summary

| Feature ID | Title | Sprint | Status at `v2.1-rc1` (`7db98f2`, `qms-00008-zft`) |
|---|---|---|---|
| F-01 | Foundation and persistence baseline | 1 | **Accepted & Deployed** (`sprint1-accepted` `e304cd9` → `v2.1-rc1` `7db98f2`) |
| F-02 | Authentication and RBAC | 1 | **Accepted & Deployed** (`sprint1-accepted` `e304cd9` → `v2.1-rc1` `7db98f2`) |
| F-03 | Queue catalog and number allocation | 1 | **Accepted & Deployed** (`sprint1-accepted` `e304cd9`, Lab 7 `1f34952` → `v2.1-rc1` `7db98f2`) |
| F-04 | Customer queue join and own-state retrieval | 1 (+ Lab 7) | **Accepted & Deployed** (`sprint1-accepted` `e304cd9`, Lab 7 `1f34952` → `v2.1-rc1` `7db98f2`) |
| F-05 | Operator lifecycle management | 1 | **Accepted & Deployed** (`sprint1-accepted` `e304cd9` → `v2.1-rc1` `7db98f2`) |
| F-06 | Integration and regression verification | 1 | **Active across all releases** (`13ad8df` / `v2.1-rc1`: 298 server, 148 client, 26 E2E Chromium) |
| F-07 | Customer cancellation and queue withdrawal | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` / `qms-00007-vf8` → `v2.1-rc1` `7db98f2`) |
| F-08 | No-show handling and recovery (+ BR-06 AC-45) | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` / `qms-00007-vf8` → `v2.1-rc1` `7db98f2`) |
| F-09 | Multi-counter support | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` / `qms-00007-vf8` → `v2.1-rc1` `7db98f2`) |
| F-10 | Priority queue policy | 2 | **Accepted & Deployed** (`v2.0` `096ab1f` / `qms-00007-vf8` → `v2.1-rc1` `7db98f2`) |
| F-11 | Operational analytics | 3 | **Accepted & Deployed** (`v2.1-rc1` `7db98f2` / `qms-00008-zft`, PR #74/#75, J6 PASS) |
| F-12 | Advance appointment booking | 3 | **Planned (Contract v1.0 approved PR #73 `fba2e2f`; not implemented, due 13 Dec)** |
| F-13 | Product hardening and launch readiness | 3 | **Planned (Contract v1.0 approved PR #73 `fba2e2f`; not implemented, due 13 Dec)** |

---

#### 6. Explicitly Uncovered / Planned Requirements and Verification Gaps

1. **F-12 Advance Appointment Booking (`FR-25`–`FR-30`, `BR-27`–`BR-32`, `AC-63`–`AC-72`, `APPT-001`–`APPT-020`, `PERF-S3-002`):** Approved contract v1.0 only (`fba2e2f`); not implemented, no test files created, not executed. Scheduled for 30 Nov – 12 Dec.
2. **F-13 Product Hardening & Launch Readiness (`FR-31`–`FR-32`, `BR-33`, `NFR-09`–`NFR-13`, `AC-73`–`AC-82`, `HARD-001`–`HARD-012`):** Approved contract v1.0 only (`fba2e2f`); security headers, login throttling (`429 RATE_LIMITED`), JSON access logs, axe-core WCAG 2.1 AA scan, Cloud SQL backup check, rehearsed rollback, and launch checklist are not yet implemented or executed. Scheduled for 12 – 13 Dec.
3. **Firefox and WebKit E2E (`NFR-12`, `AC-77`, `HARD-008`):** While Sprint 1 E2E ran on Chromium, Firefox, and WebKit (#7), Sprint 2 (F-07–F-10) and Sprint 3 (F-11) E2E suites have executed on **Chromium only** (`26/26` passed at `13ad8df`). Full cross-browser E2E (`npm run test:e2e:all-browsers`) is planned under F-13 before 13 Dec.
4. **Cloud Run / Cloud SQL Production Latency (`NFR-04`):** All `PERF-*` scripts (`PERF-001`, `PERF-S2-001`–`PERF-S2-004`, `PERF-S3-001`) ran sequentially against local Docker PostgreSQL 16; production verification on `qms-00008-zft` covered functional journeys only (`24/24`).
5. **Lab 6 Open Partner Re-tests:** `#66` (`CLOSED`-queue guard fixed on `sprint1-staging` via PR #69 `1afadd3` and deployed to `qms-bugbash`, partner re-test open; `main` unaffected; `qms-bugbash` closed to the public since 2026-11-28 and to be reopened for the re-test window) and `UATF-02` (`UAT-07` Parts 2–3 Cloud Run restart handoff wording, partner re-test open). See [change-register.md](./change-register.md).
6. **`NOSHOW-014` Race Branch Observation (`AC-32`):** Across 20 rounds of parallel F-08 return vs. customer rejoin, the "join wins" outcome was observed every round; the "return wins" outcome relies on the `ServiceQueue` row-lock serialization analyzed in `docs/features/sprint-2-f08-no-show-recovery.md` §10.

## Appendix C. Text replaced in rev 2.9 (2026-12-10)

These lines are exactly as they stood in rev 2.8, before the `v3.0` results were filled in.

> > **Version:** 2.8 | **Last Updated:** 2026-12-09 | **Author:** `@Khwanklao` | **Reviewer:** `@TeekhathatTT`  
> > **Release Candidate:** `v3.0-rc1` (`c726514`, Cloud Run revision `qms-00009-tn7` / restarted `qms-00010-s92`, PR #95) · final release-candidate code commit `14a6fac` (`sprint3-staging` after PR #96–#100; `HARD-009` recorded in PR #101 `849efd5`; final `v3.0` deploy/tag pending Issue #81)  
> | **NFR-07** | Clean-checkout local setup reproduces working stack and idempotent seed without manual intervention | `seed.test.ts` & `COUNTER-013` PASS on `14a6fac`; clean-checkout rehearsal at `b8c5c5b` passed Run 2 (`379/379` server, `171/171` client, build exit 0) after fixing `.env.example` to `127.0.0.1` | `clean-checkout-rehearsal.txt`, `v3.0-final-run.txt` | **Partial (`AC-82`: `pending: clean checkout on v3.0 (#80)`)** |
> | **NFR-13** | BR-33 JSON access logs; Cloud SQL backups ≥ 7 days; timed rollback ≤ 10 min; current ops runbook & final deploy verification | `HARD-003` **4/4 PASS** on `14a6fac`; Cloud SQL `qms-pg` `enabled: true`, daily `03:00` UTC, **`retainedBackups: 7`** (7 successful backups); rollback `qms-00008-zft` → `qms-00007-vf8` **`8.7 s`** (≤ `10 min`), roll forward **`7.3 s`**, restore rehearsal matching row counts (**PASS**); `v3.0-rc1` deploy (`8/8` migrations, `24/24` + `14/14`) PASS | `v3.0-final-run.txt`, `ops-rehearsal-2026-12-04.txt`, `v3.0-rc1-postdeploy.txt` | **Partial (`AC-74` & `AC-81` PASS; `AC-80`: `pending: verified on the v3.0 deploy (#81)`)** |
> **NFR Totals (2026-12-09):** **11 / 13 PASS** (`NFR-01`–`NFR-06`, `NFR-08`–`NFR-12`, with `NFR-04` verified locally across all 7 `PERF-*` scripts / 36 operations on `14a6fac`); **2 / 13 partial / pending `v3.0`** (`NFR-07` for `AC-82` clean checkout on `v3.0`, and `NFR-13` for `AC-80` final `v3.0` deploy check, while `AC-74` and `AC-81` under `NFR-13` are `PASS`).
> | FR-32, NFR-05, NFR-13 (final `v3.0` deploy & check) | F-13 | 3 | AC-80 | HARD-011 | `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt` (`v3.0-rc1` verified; final `v3.0` deploy check pending) | **`pending: verified on the v3.0 deploy (#81)`** — already passed on `v3.0-rc1` (`c726514` / `qms-00009-tn7`: 8/8 migrations before deploy, 24/24 + 14/14 PASS); final `AC-80` evidence can only be captured after #81 merges to `main`, deploys, and tags `v3.0` (then recorded on `sprint3-staging` so `main` receives no post-tag commits) |
> | FR-32, NFR-07 (final docs & clean checkout) | F-13 | 3 | AC-82 | HARD-012 (AC-82 part) | `README.md`, `docs/labs/lab-05/deployment.md`, `docs/sprints/sprint-3/evidence/clean-checkout-rehearsal.txt` | **`pending: clean checkout on v3.0 (#80)`** — already rehearsed PASS on `b8c5c5b` (Run 2: 379 server, 171 client); final clean checkout must run from the `v3.0` tag after #81 |
> | AC-80 | F-13 | 3 | HARD-011 | `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt` (`v3.0-rc1` verified; final `v3.0` deploy check pending) | Yes | Partial (verified on `v3.0-rc1`) | **`pending: verified on the v3.0 deploy (#81)`** | Passed on `v3.0-rc1` (`c726514` / `qms-00009-tn7`: 8/8 migrations, 24/24 + 14/14 PASS); final `v3.0` evidence captured after #81 merges/deploys/tags `v3.0` and recorded on `sprint3-staging` |
> | AC-82 | F-13 | 3 | HARD-012 | `README.md`, `docs/labs/lab-05/deployment.md`, `docs/sprints/sprint-3/evidence/clean-checkout-rehearsal.txt` | Yes | Partial (rehearsed PASS on `b8c5c5b`) | **`pending: clean checkout on v3.0 (#80)`** | Rehearsed PASS on `b8c5c5b` (Run 2: 379 server, 171 client); final clean checkout runs from the `v3.0` tag after #81 |
> **Totals at `v3.0-rc1` / final RC `14a6fac` (2026-12-09, Final Part C sync):** **84 of 86 acceptance criteria** (`AC-01`–`AC-79`, `AC-81`, and `CR51-AC1`–`CR51-AC4`) are **implemented, executed, and PASS**; **2 of 86 acceptance criteria** are **pending post-release/tag verification** (`AC-80`: `pending: verified on the v3.0 deploy (#81)` — already verified on `v3.0-rc1` `c726514`; `AC-82`: `pending: clean checkout on v3.0 (#80)` — already rehearsed on `b8c5c5b`).
> ## 3. Sprint 3 Traceability (`F-11`, `F-12`, and `F-13` Verified on `v3.0-rc1` & Final RC `14a6fac`; Post-Release `AC-80` & `AC-82` Pending `v3.0`)
> ### 3.3 F-13 Product Hardening & Launch Readiness (`FR-31`–`FR-32`, `BR-33`, `NFR-09`–`NFR-13`, `AC-73`–`AC-82`) — Verified for `AC-73`–`AC-79` & `AC-81` (`AC-80` & `AC-82` Pending Post-Release `v3.0`)
> | F-13 | Product hardening and launch readiness | 3 | **Implemented & Verified for `AC-73`–`AC-79` & `AC-81`** (`v3.0-rc1` `c726514` & final RC `14a6fac`, PR #90–#101; `HARD-009` PASS, FeedbackLoop UAT `ACCEPTED`, zero open Major/Critical); **`AC-80` (`pending: verified on the v3.0 deploy (#81)`), `AC-82` (`pending: clean checkout on v3.0 (#80)`)**; Minor `QMS-F01` fixed in PR #98 (`692aee3`), pending visual check on `v3.0` |
> **Current open / pending items and known coverage gaps (as of 2026-12-09):**
> 1. **`AC-80` (`HARD-011` — Final `v3.0` Release Deploy & Post-Deploy Check) — `pending: verified on the v3.0 deploy (#81)`:** Already passed on `v3.0-rc1` (`c726514`, `qms-00009-tn7`: 8/8 migrations applied before deploy, `24/24` + `14/14` post-deploy checks PASS in `v3.0-rc1-postdeploy.txt`). Final `AC-80` evidence (confirming revision, digest, `v3.0` tag, commit match, and post-deploy journeys) can only be captured after #81 merges to `main`, deploys, and tags `v3.0`, and will then be recorded on `sprint3-staging` so `main` receives no post-tag commits.
> 2. **`AC-82` (`HARD-012` — Final Docs & Clean-Checkout Setup Repeat on `v3.0`) — `pending: clean checkout on v3.0 (#80)`:** Already rehearsed and passed on `b8c5c5b` (`clean-checkout-rehearsal.txt` Run 2: `379/379` server, `171/171` client, build exit 0); the final clean-checkout repeat must run from the `v3.0` tag after #81.
> 3. **`QMS-F01` (Minor Defect — Footer Release Label, PR #98 `692aee3`):** Team-found stale `"QMS · Release v1.1"` text on `v3.0-rc1` was fixed via `client/src/release.ts` (`RELEASE_LABEL = 'QMS · Release v3.0'`) and verified by unit tests (`final-release-label.test.tsx` 3/3, full client 177/177 in `footer-release-label-green-run.txt` and `v3.0-final-run.txt`); visual verification on the live `v3.0` deployment remains pending #81.
> This matrix maps every functional requirement (`FR-01`–`FR-32`), business rule (`BR-01`–`BR-33`), non-functional requirement (`NFR-01`–`NFR-13`), and acceptance criterion (`AC-01`–`AC-82`, `CR51-AC1`–`CR51-AC4`) to its responsible feature, sprint, test IDs, actual test file(s) / measurement, and explicit verification outcome (`PASS`, `FAIL`, `SKIPPED`, or an explicitly qualified `pending` reason — per Final Handout §3.3). Post-release/tag items (`AC-80`, `AC-82`) are explicitly labelled with their exact pending gate and are never marked `PASS`. See [change-register.md](./change-register.md) and [sprints/sprint-3/final-uat.md](./sprints/sprint-3/final-uat.md) for Lab 5–7 and Final UAT defects, changes, and approved baseline revisions.
> | NFR-07 (reproducible local setup & seed) | F-01, F-09, F-13 | 1–3 | NFR-07 (AC-44, AC-82) | SETUP-001, COUNTER-013, HARD-012 (AC-82) | `server/tests/seed.test.ts`, `server/tests/f09-multi-counter.test.ts`, `docs/sprints/sprint-3/evidence/clean-checkout-rehearsal.txt` | **Partial / pending `v3.0`** — `SETUP-001` & `COUNTER-013` **PASS** on `14a6fac`; clean-checkout rehearsal **PASS** at `b8c5c5b` (Run 2: 379 server, 171 client); `AC-82` is **`pending: clean checkout on v3.0 (#80)`** |
> | NFR-13 (JSON access logs, ≥ 7-day backups, ≤ 10 min rollback, prod ops) | F-13 | 3 | AC-74, AC-80, AC-81 | HARD-003, HARD-011, HARD-012 | `server/tests/f13-access-log.test.ts`, `docs/sprints/sprint-3/evidence/ops-rehearsal-2026-12-04.txt`, `docs/sprints/sprint-3/evidence/v3.0-rc1-postdeploy.txt` | **Partial / pending `v3.0`** — `AC-74` (`HARD-003` 4/4 on `14a6fac`) and `AC-81` (`HARD-012`: 7-day backups, `8.7 s` rollback, restore rehearsal) **PASS**; `AC-80` passed on `v3.0-rc1` (`v3.0-rc1-postdeploy.txt`) and is **`pending: verified on the v3.0 deploy (#81)`** |
