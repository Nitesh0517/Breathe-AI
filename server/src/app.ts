import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applySecurityMiddleware,
  errorHandler,
  generalRateLimiter,
} from './middleware/security.js';
import { apiRouter } from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  applySecurityMiddleware(app);
  app.use(express.json({ limit: '50kb' }));
  app.use('/api', generalRateLimiter, apiRouter);

  // Serve built client static assets in production (single Render web service)
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      res.status(404).json({ error: 'API endpoint not found.' });
      return;
    }
    res.status(404).send('Not found');
  });

  app.use(errorHandler);
  return app;
}
