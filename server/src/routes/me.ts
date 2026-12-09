import express, { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth';
import { requireCsrf } from '../middleware/csrf';
import { validateUuidParam } from '../middleware/validateUuid';
import { listCustomerEntries, getCustomerEntry, cancelEntry } from '../services/queueService';
import { listMyAppointments, cancelAppointment, checkInAppointment } from '../services/appointmentService';
import { requireEmptyBody } from '../middleware/emptyBody';

export const meRouter = express.Router();

meRouter.param('entryId', validateUuidParam('entryId'));
meRouter.param('appointmentId', validateUuidParam('appointmentId'));

/**
 * GET /api/me/queue-entries
 * Lists all queue entries belonging to the authenticated customer (api-spec §7.3).
 * Allowed role: CUSTOMER only.
 */
meRouter.get(
  '/queue-entries',
  requireAuth,
  requireRole(Role.CUSTOMER),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entries = await listCustomerEntries(req.user!.id);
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
 * GET /api/me/queue-entries/:entryId
 * Retrieves detail and aheadCount for a customer's own queue entry (api-spec §7.4).
 * Cross-owner lookups return 404 RESOURCE_NOT_FOUND to protect customer privacy.
 * Allowed role: CUSTOMER only.
 */
meRouter.get(
  '/queue-entries/:entryId',
  requireAuth,
  requireRole(Role.CUSTOMER),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await getCustomerEntry(req.user!.id, req.params.entryId);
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
 * POST /api/me/queue-entries/:entryId/cancel
 * F-07: the owning customer cancels their own WAITING entry (Sprint 2 api-spec §3.1, FR-14, BR-13).
 * Allowed role: CUSTOMER only. Requires CSRF protection. No request body.
 * Another customer's or a missing entry: 404 RESOURCE_NOT_FOUND; not WAITING: 409.
 */
meRouter.post(
  '/queue-entries/:entryId/cancel',
  requireAuth,
  requireRole(Role.CUSTOMER),
  requireCsrf,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await cancelEntry(req.user!.id, req.params.entryId);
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

// ---------------------------------------------------------------------------------------------
// F-12 Advance appointment booking: customer endpoints (Sprint 3 api-spec §3.2.7 to §3.2.9).

/** GET /api/me/appointments: own appointments, newest startsAt first, with effectiveStatus (AC-70). */
meRouter.get(
  '/appointments',
  requireAuth,
  requireRole(Role.CUSTOMER),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointments = await listMyAppointments(req.user!.id);
      res.status(200).json({ data: { appointments } });
    } catch (error) {
      next(error);
    }
  }
);

/** POST /api/me/appointments/:appointmentId/cancel (AC-68). */
meRouter.post(
  '/appointments/:appointmentId/cancel',
  requireAuth,
  requireRole(Role.CUSTOMER),
  requireCsrf,
  requireEmptyBody,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await cancelAppointment(req.user!.id, req.params.appointmentId);
      res.status(200).json({ data: { appointment } });
    } catch (error) {
      next(error);
    }
  }
);

/** POST /api/me/appointments/:appointmentId/check-in (AC-69, AC-71). */
meRouter.post(
  '/appointments/:appointmentId/check-in',
  requireAuth,
  requireRole(Role.CUSTOMER),
  requireCsrf,
  requireEmptyBody,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await checkInAppointment(req.user!.id, req.params.appointmentId);
      res.status(201).json({ data: result });
    } catch (error) {
      next(error);
    }
  }
);
