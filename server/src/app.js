import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { LIMITS } from './config/constants.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createLearnerRouter } from './routes/learnerRoutes.js';
import { createInterviewRouter } from './routes/interviewRoutes.js';
import { createMetaRouter } from './routes/metaRoutes.js';
import { createStatsRouter } from './routes/statsRoutes.js';
import { statsService } from './services/statsService.js';
import { learnerService } from './services/learnerService.js';
import { interviewService } from './services/interviewService.js';

/**
 * Builds the Express application. Services are injectable so HTTP behaviour can be
 * tested without a live database. The app is the business and data tier only:
 * the React SPA runs on its own port and calls /api via CORS or the Vite proxy.
 */
export function createApp({ services = {} } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: config.clientOrigin, methods: ['GET', 'POST', 'PUT'] }));
  app.use(requestLogger);
  app.use(express.json({ limit: LIMITS.jsonBodyLimit }));

  app.use('/api', createMetaRouter(services.learners ?? learnerService));
  app.use('/api/learners', createLearnerRouter(services.learners ?? learnerService));
  app.use('/api/stats', createStatsRouter(services.stats ?? statsService));
  app.use('/api/interview-requests', createInterviewRouter(services.interviews ?? interviewService));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
