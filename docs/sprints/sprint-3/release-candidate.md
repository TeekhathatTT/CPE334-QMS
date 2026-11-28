# Deliverable 2 Release Candidate (issue #49)

| Field | Value |
|---|---|
| Version | 1.4 (2026-11-28) |
| Author / reviewer | `@TeekhathatTT` / `@Khwanklao` |
| Candidate commit | `13ad8df` on `sprint2-staging` (the merge of PR #74) |
| Release PR | #75 `sprint2-staging` → `main`, approved by `@Khwanklao` and merged as `7db98f2`. The tree is identical to `13ad8df` (`git diff 13ad8df 7db98f2` is empty). |
| Previous accepted release | `096ab1f`, Cloud Run revision `qms-00007-vf8` (Sprint 2, issue #43) |
| Sprint 1 baseline | `e304cd9`, revision `qms-00005-5kz` |

A step is marked **done** only when it was executed. Each step that has not run yet says **pending**, together with the reason.

## 1. Tags

| Tag | Commit | Meaning | Status |
|---|---|---|---|
| `sprint1-accepted` | `e304cd9` | Accepted Sprint 1 `main` commit | **done**: annotated tag pushed on 2026-11-28 |
| `v2.0` | `096ab1f` | Accepted Sprint 2 release (F-07 – F-10, Lab 7 BR-06) | **done**: annotated tag pushed on 2026-11-28 |
| `v2.1-rc1` | `7db98f2` (merge of PR #75 on `main`) | This release candidate, deployed as `qms-00008-zft` | **done**: annotated tag pushed on 2026-11-28 |

## 2. Content of the candidate

The candidate adds three PRs to `096ab1f`. F-07 to F-10 and the Lab 7 BR-06 change are already on `main`, and the candidate does not change them.

| PR | Content |
|---|---|
| #72 | Docs: record of the accepted Sprint 2 release |
| #73 | Sprint 3 contracts: SRS v6.0, SDS for F-11, F-12 and F-13, Sprint 3 API and UI spec, STS |
| #74 | F-11 Operational analytics: a read-only endpoint and the operator page |

Schema and configuration changes:
- No Prisma schema change and no new migration. `prisma migrate deploy` is not needed.
- No new env vars or secrets.
- One new npm script, `test:perf:f11`.

## 3. Regression on the candidate (done)

Run locally on 2026-11-28 at `13ad8df`, against PostgreSQL 16 in Docker. Raw output: [evidence/rc1-regression-run.txt](./evidence/rc1-regression-run.txt).

| Suite | Passed | Failed | Skipped |
|---|---|---|---|
| `npm run build` (server and client) | pass | — | — |
| Server: Vitest and supertest on a real DB, 22 files | 298 | 0 | 0 |
| Client: Vitest and RTL, 10 files | 148 | 0 | 0 |
| E2E: Playwright on Chromium, Sprint 1 to 3 journeys | 26 | 0 | 0 |

The server log contains one `PrismaClientKnownRequestError` printed to stderr. It is expected: test NUMBER-002 forces a unique violation to prove that the transaction rolls back, and the test passes.

What was not run, and the open defects:
- Firefox and WebKit E2E. These are F-13 work (NFR-12, AC-77), due 13 December.
- F-12 and F-13 exist as contracts only. AC-63 to AC-82 are `planned`.
- #66 (Lab 6, CLOSED-queue guard) is fixed on `sprint1-staging` by PR #69. The partner team's re-test is still open.
- No test was skipped, weakened or deleted.

## 4. Cross-feature and post-deploy checks

The post-deploy journeys run against the production URL as the seeded synthetic accounts. They cover these checks on one queue, General Inquiry Desk:

| ID | Check |
|---|---|
| J1 | Sprint 1 continuity: login → join → Call Next → start → complete, and the customer reads the completed entry |
| J2 | F-07: the customer cancels, and a cancelled entry is never called |
| J3 | F-08: no-show, then recover |
| J4 | F-09: Call Next at Counter 1 calls the recovered entry, and the customer sees the counter name |
| J5 | F-10: a customer cannot elevate their own entry (403); the operator sets PRIORITY; the priority entry is called first; a priority change on a CALLED entry is rejected (409) |
| J6 | F-11: operator1's report for today counts the entries above; customer1 gets 403; the unassigned operator2 gets 403; a range over 31 days gets 400 |
| END | No active entries are left, and the history is kept, which shows persistence |

Status: **done**. 24 of 24 checks passed on 2026-11-28 against revision `qms-00008-zft`. Raw output: [evidence/rc1-postdeploy.txt](./evidence/rc1-postdeploy.txt). J6.1 counted `joined=10`: six entries from this run plus four left by the Sprint 2 post-deploy run earlier the same day, all now terminal. END found 15 entries in the history and none active, so the data persisted across the redeploy from `qms-00007-vf8`.

## 5. Deploy record

| Item | Value |
|---|---|
| Cloud SQL `qms-pg` | `ALWAYS` / `RUNNABLE` during the checks. After the checks, on 2026-11-28, it was stopped with the user's approval: `NEVER` / `STOPPED`, and `/api/health` answers `503` (degraded) until it is started again (`deployment.md` §13.4). |
| Migration | none needed |
| Deploy run ID | `46156480230` (Deploy to Cloud Run, push to `main`, success) |
| Cloud Run revision | `qms-00008-zft`, 100% of traffic, env `COMMIT_SHA=7db98f2` |
| Commit and tag | `7db98f2`; `/api/health` returns `{"status":"ok","database":"ok","version":"7db98f2"}`. Tag `v2.1-rc1` → `7db98f2` (§1). |

## 6. Readiness review

| Question | Answer on 2026-11-28 |
|---|---|
| Does every planned Deliverable 2 feature pass on the candidate? | Yes. F-07 to F-11 pass the full automated suite (§3). |
| Is Sprint 1 behaviour intact? | Yes. The Sprint 1 E2E journeys pass on the candidate, and J1 (login → join → call → serve → complete) passes on the deployed `qms-00008-zft`. |
| Are there known risks? | Two. E2E has evidence for Chromium only, and production latency for F-11 has not been measured. The PERF-S3-001 p95 of 22.0 ms was measured locally. |
| Go or no-go | Go to release, after `@Khwanklao` reviews #75 |

## 7. Remaining work to the final release (13 December 2026)

Exams run from 1 to 11 December, so most of this work is planned for 29–30 November and 12 December.

| ID | Achieved so far (tested commit) | Remaining action | Owner | Target date |
|---|---|---|---|---|
| F-11 | AC-56 to AC-62 tested at `e2ea189`. Deployed as `7db98f2` / `qms-00008-zft`, and J6 passed. | Done: `accepted` (merged to `main`, tagged `v2.1-rc1`, deployed) | `@TeekhathatTT` | 29 Nov |
| F-12 Appointment booking | Contract v1.0 (`fba2e2f`). AC-63 to AC-72 planned. | New issue, then RED → GREEN for the BOOK tests, the additive migration, the UI, and E2E | `@TeekhathatTT` (review: `@Khwanklao`) | 30 Nov to 12 Dec |
| F-13 Hardening | Contract v1.1. AC-73 to AC-82 planned. | Security headers, login throttle, access-log fixes, axe scan, three-browser E2E, rollback and backup rehearsal, launch checklist | `@TeekhathatTT` and `@Khwanklao` | 12 Dec |
| #66 (Lab 6) | Fix merged in #69 and deployed to `qms-bugbash` (closed to the public since 2026-11-28, rev. 1.4) | Reopen `qms-bugbash` for an agreed window, then the partner team re-tests and the issue closes | partner team (FeedbackLoop) | before 12 Dec |
| UAT re-tests | Sprint 2 UAT done | Re-test F-11 and F-12 with the UAT team | both | 12 Dec |
| Final video | — | Record the final demo on the tagged release | both | 12–13 Dec |
| Final release | — | Release PR, tag `v3.0`, deploy, run the launch checklist (FR-32) | `@TeekhathatTT` (review: `@Khwanklao`) | 13 Dec |
| Cloud SQL cost | Stopped on 2026-11-28 after the checks | Start `qms-pg` before any demo, UAT or grading, and before the final release | `@TeekhathatTT` | as needed |

## 8. Revision history

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 2026-11-28 | `@TeekhathatTT` | First version: regression on `13ad8df`, the post-deploy plan and the remaining-work plan. The post-deploy results are still pending. |
| 1.1 | 2026-11-28 | `@TeekhathatTT` | After the merge of #75: §4 results (24/24), the §5 deploy record, the `v2.1-rc1` target commit, and the Sprint 1 and F-11 rows in §6 and §7. The previous text was "pending" in each of those cells. |
| 1.2 | 2026-11-28 | `@TeekhathatTT` | §1: the three tags were pushed (previous status: "pending", because the tool could not push tags). §5 tag cell and §7 F-11 row changed to match. Migration state, env vars and the release history were recorded in `docs/labs/lab-05/deployment.md` §13. |
| 1.3 | 2026-11-28 | `@TeekhathatTT` | §5 and §7: Cloud SQL was stopped after the checks. Previous text: "`ALWAYS` / `RUNNABLE` … (not stopped since the Sprint 2 release)" and "Stop `qms-pg` after the post-deploy checks …". |
| 1.4 | 2026-11-28 | `@TeekhathatTT` | §7 #66 row: `qms-bugbash` is closed to the public, and the re-test needs it reopened. Previous text: "Fix merged in #69 and deployed to `qms-bugbash` / Partner team re-tests, then the issue closes". |
