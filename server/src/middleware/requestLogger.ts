import { Request, Response, NextFunction } from 'express';

/**
 * Structured JSON access logger (SRS BR-33, NFR-13, AC-74).
 * Emits exactly one JSON line per finished HTTP response using an explicit
 * allow-list of non-sensitive fields only: never serializes request bodies,
 * query strings, cookies, CSRF tokens, Authorization headers, or passwords.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on('finish', () => {
    const durationMs = Math.max(0, Date.now() - start);
    const rawUrl = req.originalUrl || req.path || '/';
    const queryIndex = rawUrl.indexOf('?');
    const path = (queryIndex === -1 ? rawUrl : rawUrl.slice(0, queryIndex)) || '/';

    const logEntry = {
      timestamp: new Date().toISOString(),
      requestId: req.requestId || (res.getHeader('X-Request-Id') as string) || 'unknown',
      method: req.method,
      path,
      status: res.statusCode,
      durationMs,
    };

    if (process.env.NODE_ENV !== 'test') {
      console.log(JSON.stringify(logEntry));
    }
  });

  next();
}

