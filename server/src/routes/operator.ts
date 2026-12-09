import express, { Request, Response, NextFunction } from 'express';
import { CounterStatus, QueuePriority, Role, SlotStatus } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../errors/AppError';
import { requireAuth, requireRole } from '../middleware/auth';
import { requireCsrf } from '../middleware/csrf';
import { requireQueueAssignment } from '../middleware/queueAssignment';
import { validateUuidParam } from '../middleware/validateUuid';
import {
  listAssignedQueues,
  listOperatorQueueEntries,
  callNextEntry,
  startServiceEntry,
  completeServiceEntry,
  markNoShowEntry,
  recoverNoShowEntry,
  listQueueCounters,
  updateCounterStatus,
  callNextAtCounter,
  updateEntryPriority,
} from '../services/operatorService';
import { getQueueAnalytics } from '../services/analyticsService';
import { validateRequest } from '../middleware/validateRequest';
import { createSlot, listOperatorSlots, closeSlot, listOperatorAppointments } from '../services/appointmentService';

export const operatorRouter = express.Router();

operatorRouter.param('queueId', validateUuidParam('queueId'));
operatorRouter.param('entryId', validateUuidParam('entryId'));
operatorRouter.param('counterId', validateUuidParam('counterId'));
operatorRouter.param('slotId', validateUuidParam('slotId'));

const updateCounterStatusBodySchema = z
  .object({
    status: z.enum([CounterStatus.OPEN, CounterStatus.CLOSED]),
  })
  .strict();

const updateEntryPriorityBodySchema = z
  .object({
    priority: z.enum([QueuePriority.NORMAL, QueuePriority.PRIORITY]),
  })
  .strict();

/**
 * GET /api/operator/queues
 * Lists all service queues assigned to the authenticated operator (api-spec §8.1).
 * Allowed role: OPERATOR only.
 */
operatorRouter.get(
  '/queues',
  requireAuth,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const queues = await listAssignedQueues(req.user!.id);
      res.status(200).json({
        data: {
          queues,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/operator/queues/:queueId/entries
 * Lists all entries for an assigned queue in deterministic FIFO order (api-spec §8.2, QUEUE-007).
 * Allowed role: assigned OPERATOR only.
 */
operatorRouter.get(
  '/queues/:queueId/entries',
  requireAuth,
  requireRole(Role.OPERATOR),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entries = await listOperatorQueueEntries(req.params.queueId);
      res.status(200).json({
        data: {
          entries,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/queues/:queueId/call-next
 * Selects the oldest eligible WAITING entry in FIFO order and transitions it to CALLED (api-spec §8.3).
 * Returns 204 No Content with no body when no eligible WAITING entry exists.
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.post(
  '/queues/:queueId/call-next',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await callNextEntry(req.params.queueId);
      if (!entry) {
        res.status(204).end();
        return;
      }
      res.status(200).json({
        data: {
          entry,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/queue-entries/:entryId/start
 * Transitions a CALLED entry to SERVING (api-spec §8.4).
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.post(
  '/queue-entries/:entryId/start',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await startServiceEntry(req.user!.id, req.params.entryId);
      res.status(200).json({
        data: {
          entry,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/queue-entries/:entryId/complete
 * Transitions a SERVING entry to COMPLETED (api-spec §8.5).
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.post(
  '/queue-entries/:entryId/complete',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await completeServiceEntry(req.user!.id, req.params.entryId);
      res.status(200).json({
        data: {
          entry,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/queue-entries/:entryId/no-show
 * F-08: marks a CALLED entry NO_SHOW (Sprint 2 api-spec §9.1).
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.post(
  '/queue-entries/:entryId/no-show',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await markNoShowEntry(req.user!.id, req.params.entryId);
      res.status(200).json({ data: { entry } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/queue-entries/:entryId/recover
 * F-08: returns a NO_SHOW entry to the queue once, at its original FIFO position (Sprint 2 api-spec §9.2).
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.post(
  '/queue-entries/:entryId/recover',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await recoverNoShowEntry(req.user!.id, req.params.entryId);
      res.status(200).json({ data: { entry } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/operator/queues/:queueId/counters
 * F-09: lists counters for an assigned queue in deterministic order (Sprint 2 api-spec §14.1).
 * Allowed role: assigned OPERATOR only.
 */
operatorRouter.get(
  '/queues/:queueId/counters',
  requireAuth,
  requireRole(Role.OPERATOR),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const counters = await listQueueCounters(req.params.queueId);
      res.status(200).json({ data: { counters } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /api/operator/counters/:counterId/status
 * F-09: opens or closes a counter (Sprint 2 api-spec §14.2).
 * Allowed role: assigned OPERATOR (matching assignedOperatorId if set). Requires CSRF.
 */
operatorRouter.patch(
  '/counters/:counterId/status',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateCounterStatusBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return next(new AppError(400, 'INVALID_ARGUMENT', 'Counter status must be OPEN or CLOSED.'));
      }
      const counter = await updateCounterStatus(req.params.counterId, req.user!.id, parsed.data.status);
      res.status(200).json({ data: { counter } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/operator/counters/:counterId/call-next
 * F-09: calls the oldest eligible WAITING entry for an OPEN counter (Sprint 2 api-spec §14.3).
 * Allowed role: assigned OPERATOR (matching assignedOperatorId if set). Requires CSRF.
 */
operatorRouter.post(
  '/counters/:counterId/call-next',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await callNextAtCounter(req.params.counterId, req.user!.id);
      res.status(200).json({ data: { entry } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /api/operator/queue-entries/:entryId/priority
 * F-10: updates a WAITING entry's priority between NORMAL and PRIORITY (Sprint 2 api-spec §19).
 * Allowed role: assigned OPERATOR only. Requires CSRF protection.
 */
operatorRouter.patch(
  '/queue-entries/:entryId/priority',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateEntryPriorityBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return next(new AppError(400, 'INVALID_ARGUMENT', 'Priority must be NORMAL or PRIORITY.'));
      }
      const entry = await updateEntryPriority(req.user!.id, req.params.entryId, parsed.data.priority);
      res.status(200).json({ data: { entry } });
    } catch (error) {
      next(error);
    }
  }
);

const analyticsQuerySchema = z
  .object({
    from: z.string(),
    to: z.string(),
  })
  .strict();

/**
 * GET /api/operator/queues/:queueId/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD
 * F-11: read-only operational analytics for an assigned queue (Sprint 3 api-spec §2.1, SRS FR-23, BR-24 – BR-26).
 * Allowed role: assigned OPERATOR only. Safe read: no CSRF token, no writes.
 */
operatorRouter.get(
  '/queues/:queueId/analytics',
  requireAuth,
  requireRole(Role.OPERATOR),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = analyticsQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return next(new AppError(400, 'INVALID_ARGUMENT', 'Query must contain exactly from and to (YYYY-MM-DD).'));
      }
      const analytics = await getQueueAnalytics(req.params.queueId, parsed.data.from, parsed.data.to);
      res.status(200).json({ data: { analytics } });
    } catch (error) {
      next(error);
    }
  }
);

// ---------------------------------------------------------------------------------------------
// F-12 Advance appointment booking: operator endpoints (Sprint 3 api-spec §3.2.1 to §3.2.4).

const createSlotBodySchema = z
  .object({
    startsAt: z.string().datetime({ offset: true }),
    durationMinutes: z.number().int().min(15).max(120),
    capacity: z.number().int().min(1).max(20),
  })
  .strict();

const slotDateQuerySchema = z.object({ date: z.string() }).strict();

const closeSlotBodySchema = z
  .object({ status: z.enum([SlotStatus.OPEN, SlotStatus.CLOSED]) })
  .strict();

/**
 * POST /api/operator/queues/:queueId/slots
 * F-12 AC-63: an assigned operator creates a slot (start, duration 15-120 min, capacity 1-20).
 */
operatorRouter.post(
  '/queues/:queueId/slots',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  validateRequest({ body: createSlotBodySchema }),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof createSlotBodySchema>;
      const slot = await createSlot(req.user!.id, req.params.queueId, {
        startsAt: new Date(body.startsAt),
        durationMinutes: body.durationMinutes,
        capacity: body.capacity,
      });
      res.status(201).json({ data: { slot } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/operator/queues/:queueId/slots?date=YYYY-MM-DD
 * F-12: every slot of the date (any status) with bookedCount. Safe read.
 */
operatorRouter.get(
  '/queues/:queueId/slots',
  requireAuth,
  requireRole(Role.OPERATOR),
  validateRequest({ query: slotDateQuerySchema }),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const slots = await listOperatorSlots(req.params.queueId, req.query.date);
      res.status(200).json({ data: { slots } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/operator/queues/:queueId/appointments?date=YYYY-MM-DD
 * F-12: appointments of the date's slots, with customerId. Safe read.
 */
operatorRouter.get(
  '/queues/:queueId/appointments',
  requireAuth,
  requireRole(Role.OPERATOR),
  validateRequest({ query: slotDateQuerySchema }),
  requireQueueAssignment,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointments = await listOperatorAppointments(req.params.queueId, req.query.date);
      res.status(200).json({ data: { appointments } });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /api/operator/slots/:slotId  { "status": "CLOSED" }
 * F-12 AC-64: close a slot (idempotent); reopening returns 409 INVALID_STATE_TRANSITION.
 */
operatorRouter.patch(
  '/slots/:slotId',
  requireAuth,
  requireCsrf,
  requireRole(Role.OPERATOR),
  validateRequest({ body: closeSlotBodySchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.body as z.infer<typeof closeSlotBodySchema>;
      const slot = await closeSlot(req.user!.id, req.params.slotId, status);
      res.status(200).json({ data: { slot } });
    } catch (error) {
      next(error);
    }
  }
);
