import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { router } from './routes/index.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1); // Render runs behind a proxy; needed for rate limiting by IP
  // Images are displayed by the frontend, which lives on a different origin.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientOrigins }));
  app.use(compression());
  app.use(express.json({ limit: '50kb' }));

  app.use('/api', router);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
