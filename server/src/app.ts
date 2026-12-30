import express, { type Express } from 'express';

import { apiRouter } from './routes/index.ts';

/**
 * Builds the Express application without binding it to a port, so tests can
 * exercise the HTTP layer in-process.
 */
export function createApp(): Express {
  const app = express();

  app.use('/api/v1', apiRouter);

  return app;
}
