import { Request, Response, NextFunction } from 'express';

/** Exact NFR-09 Content-Security-Policy header value (api-spec §4.2, feature SDS D-1). */
export const CONTENT_SECURITY_POLICY =
  "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

/** Exact NFR-09 HSTS header value (emitted only when running in production). */
export const STRICT_TRANSPORT_SECURITY = 'max-age=15552000; includeSubDomains';

/**
 * Sets NFR-09 / AC-73 HTTP security headers on every response (HTML, API, 401, 404, 5xx).
 * Must be registered before all routes, static serving, and error handlers.
 */
export function createSecurityHeadersMiddleware(configuredNodeEnv?: string) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');

    const effectiveNodeEnv = configuredNodeEnv ?? process.env.NODE_ENV;
    if (effectiveNodeEnv === 'production') {
      res.setHeader('Strict-Transport-Security', STRICT_TRANSPORT_SECURITY);
    }

    next();
  };
}
