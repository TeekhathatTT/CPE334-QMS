import express, { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth';
import { requireCsrf } from '../middleware/csrf';
import { requireEmptyBody } from '../middleware/emptyBody';
import { validateUuidParam } from '../middleware/validateUuid';
import { bookSlot } from '../services/appointmentService';

export const slotsRouter = express.Router();

slotsRouter.param('slotId', validateUuidParam('slotId'));

/**
 * POST /api/slots/:slotId/appointments
 * F-12 AC-66, AC-67: book one place in a bookable slot. Allowed role: CUSTOMER. CSRF. Empty body.
 */
slotsRouter.post(
  '/:slotId/appointments',
  requireAuth,
  requireRole(Role.CUSTOMER),
  requireCsrf,
  requireEmptyBody,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await bookSlot(req.user!.id, req.params.slotId);
      res.status(201).json({ data: { appointment } });
    } catch (error) {
      next(error);
    }
  }
);
