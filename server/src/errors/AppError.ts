export type ErrorCode =
  | 'INVALID_ARGUMENT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RESOURCE_NOT_FOUND'
  | 'QUEUE_NOT_AVAILABLE'
  | 'DUPLICATE_ACTIVE_ENTRY'
  | 'MAX_ACTIVE_ENTRIES_REACHED'
  | 'INVALID_STATE_TRANSITION'
  | 'CONCURRENT_MODIFICATION'
  /** F-08: a NO_SHOW entry that was already returned to the queue once (BR-16). */
  | 'RECOVERY_LIMIT_REACHED'
  /** F-09: counter-scoped Call Next attempted on a CLOSED counter (BR-19). */
  | 'COUNTER_CLOSED'
  /** F-09: counter-scoped Call Next attempted when no WAITING entries exist (BR-19). */
  | 'NO_WAITING_ENTRIES'
  /** F-12: a slot already starts at this time in the queue (BR-27). */
  | 'DUPLICATE_SLOT'
  /** F-12: booking a CLOSED slot (BR-27). */
  | 'SLOT_CLOSED'
  /** F-12: slot capacity reached (BR-29). */
  | 'SLOT_FULL'
  /** F-12: outside the booking window, or cancelling at/after the start (BR-28, BR-30). */
  | 'BOOKING_WINDOW_CLOSED'
  /** F-12: a second active appointment in the same queue (BR-29). */
  | 'DUPLICATE_BOOKING'
  /** F-12: check-in outside [startsAt - 15 min, startsAt + 15 min] (BR-31). */
  | 'CHECK_IN_WINDOW_CLOSED'
  /** F-13: login throttling limit reached for email or client IP (FR-31, NFR-10). */
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;

  constructor(statusCode: number, code: ErrorCode, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static badRequest(message = 'Invalid argument'): AppError {
    return new AppError(400, 'INVALID_ARGUMENT', message);
  }

  static unauthorized(message = 'Authentication required'): AppError {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Access forbidden'): AppError {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Resource not found'): AppError {
    return new AppError(404, 'RESOURCE_NOT_FOUND', message);
  }

  static conflict(code: ErrorCode, message: string): AppError {
    return new AppError(409, code, message);
  }

  static internal(message = 'An unexpected server error occurred'): AppError {
    return new AppError(500, 'INTERNAL_ERROR', message);
  }
}

