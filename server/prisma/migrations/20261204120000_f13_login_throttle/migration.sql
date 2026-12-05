-- F-13 Product hardening: persistent login throttling (SRS v6.0 FR-31, NFR-10; feature SDS §3; issue #82).
-- Additive migration: one new table. Existing tables are not changed.

-- CreateTable
CREATE TABLE "LoginThrottle" (
    "key" VARCHAR(320) NOT NULL,
    "windowStart" TIMESTAMPTZ NOT NULL,
    "failures" INTEGER NOT NULL CHECK ("failures" >= 0),

    CONSTRAINT "LoginThrottle_pkey" PRIMARY KEY ("key")
);
