import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { requestIdMiddleware } from './middleware/requestId';
import { requestLogger } from './middleware/requestLogger';
import { createSecurityHeadersMiddleware } from './middleware/securityHeaders';
import { errorHandler } from './middleware/errorHandler';
import { validateUuidParam } from './middleware/validateUuid';
import { loadSession } from './middleware/session';
import { authRouter } from './routes/auth';
import { queuesRouter } from './routes/queues';
import { meRouter } from './routes/me';
import { operatorRouter } from './routes/operator';
import { slotsRouter } from './routes/slots';
import { healthRouter } from './routes/health';
import { AppError } from './errors/AppError';
import { mountClient } from './staticClient';

export interface AppOptions {
  /** Defaults to `process.env.NODE_ENV`. The built client is served only for `production`. */
  nodeEnv?: string;
  /** Directory of the built client; defaults to `client/dist` in the repository. */
  clientDist?: string;
}

export function createApp(options: AppOptions = {}): Express {
  const nodeEnv = options.nodeEnv ?? process.env.NODE_ENV;
  const app = express();

  // F-13 (NFR-09 / AC-73): never advertise Express and emit defensive security headers before all routes.
  app.disable('x-powered-by');
  // Resolve the real client IP behind a single reverse proxy hop (e.g. Cloud Run) while
  // keeping direct local/Supertest connections unchanged.
  app.set('trust proxy', 1);
  app.use(createSecurityHeadersMiddleware(options.nodeEnv));

  // CORS is opt-in. The browser client is served same-origin (Vite proxy in development),
  // so no cross-origin access is granted unless CORS_ORIGIN lists explicit origins.
  const corsOrigins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (corsOrigins.length > 0) {
    app.use(cors({ origin: corsOrigins, credentials: true, exposedHeaders: ['Retry-After'] }));
  }

  // Base middleware
  app.use(express.json());
  app.use(cookieParser());
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  // Public health/version check (Issue #17). Mounted before session loading so it never
  // touches the session table and still answers 503 (not 500) when the database is down.
  app.use('/api/health', healthRouter);

  // Resolves the session cookie into req.user; never rejects by itself (requireAuth does).
  app.use(loadSession);

  // Automatic UUIDv4 validation for route parameters
  app.param('queueId', validateUuidParam('queueId'));
  app.param('entryId', validateUuidParam('entryId'));

  // API routes
  const apiRouter = express.Router();
  apiRouter.use('/auth', authRouter);
  apiRouter.use('/queues', queuesRouter);
  apiRouter.use('/me', meRouter);
  apiRouter.use('/operator', operatorRouter);
  apiRouter.use('/slots', slotsRouter);
  app.use('/api', apiRouter);

  // Production serves the built client from this same origin (single-origin deployment).
  // Development uses the Vite dev server + proxy; tests never serve static files.
  if (nodeEnv === 'production') {
    mountClient(app, options.clientDist);
  }

  // Catch-all for undefined routes conforming to SDS §5.1 / §5.3
  app.use((req: Request, res: Response, next: NextFunction) => {
    next(new AppError(404, 'RESOURCE_NOT_FOUND', `Route ${req.method} ${req.path} not found.`));
  });

  // Centralized error handler
  app.use(errorHandler);

  return app;
}

export const app = createApp();
