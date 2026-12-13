import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import apiRoutes from './routes/index.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_BUILD_DIR = path.resolve(currentDir, '../../client/dist');

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 'loopback');
  app.use(securityHeaders);
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', apiRoutes);
  app.use('/api', notFound);

  if (existsSync(CLIENT_BUILD_DIR)) {
    app.use('/assets', express.static(path.join(CLIENT_BUILD_DIR, 'assets'), { immutable: true, maxAge: '1y' }), (_req, res) => res.sendStatus(404));
    app.use(express.static(CLIENT_BUILD_DIR));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(CLIENT_BUILD_DIR, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
