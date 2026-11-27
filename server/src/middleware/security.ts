import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import type { Express, Request, Response, NextFunction } from 'express';

export function applySecurityMiddleware(app: Express): void {
  // Trust Render / reverse-proxy headers for accurate rate limiting
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );

  const allowedOrigins = new Set(
    (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  );
  if (process.env.RENDER_EXTERNAL_URL) {
    allowedOrigins.add(process.env.RENDER_EXTERNAL_URL.trim());
  }

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      // Allow requests with no Origin header (e.g. curl, same-origin navigation, tests)
      if (!origin) {
        callback(null, { origin: true });
        return;
      }

      // Allow same-origin requests (needed for Vite crossorigin module scripts & Render domains)
      const host = req.headers.host;
      const isSameHost =
        Boolean(host) &&
        (origin === `http://${host}` || origin === `https://${host}`);

      if (isSameHost || allowedOrigins.has(origin)) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST'],
          allowedHeaders: ['Content-Type'],
          maxAge: 600,
        });
        return;
      }

      callback(new Error('CORS origin not permitted'));
    }),
  );
}

export const generalRateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a moment before trying again.',
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000,
  limit: Number(process.env.AI_RATE_LIMIT_MAX_REQUESTS) || 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'AI assistant rate limit reached. Please wait a minute before asking another question.',
  },
});

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err.message === 'CORS origin not permitted') {
    res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
    return;
  }

  // Never leak stack traces or environment details to clients
  const isProd = process.env.NODE_ENV === 'production';
  res.status(500).json({
    error: isProd ? 'An unexpected server error occurred.' : err.message || 'Internal server error',
  });
}
