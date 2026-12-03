-- F-12 Advance appointment booking (SRS v6.0 FR-25..FR-30, BR-27..BR-32; feature SDS §4; issue #78).
-- Additive migration: two enums and two new tables. Existing tables (QueueEntry, ServiceQueue,
-- Counter, User) are not changed. No data is provisioned.

-- CreateEnum
CREATE TYPE "SlotStatus" AS ENUM ('OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('BOOKED', 'CANCELLED', 'CHECKED_IN');

-- CreateTable
CREATE TABLE "AppointmentSlot" (
    "id" UUID NOT NULL,
    "serviceQueueId" UUID NOT NULL,
    "startsAt" TIMESTAMPTZ NOT NULL,
    "endsAt" TIMESTAMPTZ NOT NULL,
    "capacity" INTEGER NOT NULL,
    "status" "SlotStatus" NOT NULL DEFAULT 'OPEN',
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "AppointmentSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "id" UUID NOT NULL,
    "slotId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'BOOKED',
    "bookedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledAt" TIMESTAMPTZ,
    "checkedInAt" TIMESTAMPTZ,
    "queueEntryId" UUID,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppointmentSlot_serviceQueueId_startsAt_idx" ON "AppointmentSlot"("serviceQueueId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "AppointmentSlot_serviceQueueId_startsAt_key" ON "AppointmentSlot"("serviceQueueId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_queueEntryId_key" ON "Appointment"("queueEntryId");

-- CreateIndex
CREATE INDEX "Appointment_customer_bookedAt_idx" ON "Appointment"("customerId", "bookedAt" DESC);

-- CreateIndex
CREATE INDEX "Appointment_slotId_idx" ON "Appointment"("slotId");

-- AddForeignKey
ALTER TABLE "AppointmentSlot" ADD CONSTRAINT "AppointmentSlot_serviceQueueId_fkey" FOREIGN KEY ("serviceQueueId") REFERENCES "ServiceQueue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentSlot" ADD CONSTRAINT "AppointmentSlot_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "AppointmentSlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_queueEntryId_fkey" FOREIGN KEY ("queueEntryId") REFERENCES "QueueEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- BR-27: capacity 1-20 and a positive duration.
ALTER TABLE "AppointmentSlot"
  ADD CONSTRAINT "AppointmentSlot_capacity_check" CHECK ("capacity" BETWEEN 1 AND 20),
  ADD CONSTRAINT "AppointmentSlot_time_check" CHECK ("endsAt" > "startsAt");

-- BR-31/BR-32: CHECKED_IN exactly when the appointment is linked to its queue entry.
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_checked_in_link_check"
  CHECK (("status" = 'CHECKED_IN') = ("queueEntryId" IS NOT NULL AND "checkedInAt" IS NOT NULL));

-- BR-29: database backstop against two active appointments of one customer in one slot.
CREATE UNIQUE INDEX "Appointment_active_customer_slot_uidx"
  ON "Appointment" ("slotId", "customerId")
  WHERE "status" IN ('BOOKED', 'CHECKED_IN');
