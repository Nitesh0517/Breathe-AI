import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import type { Express, Request, Response, NextFunction } from 'express';
import { getRateLimitConfig } from '../config/env.js';

function buildAllowedOrigins(): Set<string> {
  const allowed = new Set(
    (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  );

  if (process.env.RENDER_EXTERNAL_URL) {
    allowed.add(process.env.RENDER_EXTERNAL_URL.trim());
  }
  if (process.env.VERCEL_URL) {
    const rawVercelUrl = process.env.VERCEL_URL.trim();
    allowed.add(rawVercelUrl.startsWith('http') ? rawVercelUrl : `https://${rawVercelUrl}`);
  }
  return allowed;
}

export function applySecurityMiddleware(app: Express): void {
  // Trust Render / Vercel reverse-proxy headers for accurate rate limiting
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
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  const allowedOrigins = buildAllowedOrigins();
  const isProd = process.env.NODE_ENV === 'production';

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      // Allow requests with no Origin header (e.g. curl, same-origin navigation, health checks, tests)
      if (!origin) {
        callback(null, { origin: true });
        return;
      }

      const host = req.headers.host;
      const isSameHost =
        Boolean(host) &&
        (origin === `https://${host}` || (!isProd && origin === `http://${host}`));

      if (isSameHost || allowedOrigins.has(origin)) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'OPTIONS'],
          allowedHeaders: ['Content-Type'],
          maxAge: 600,
        });
        return;
      }

      callback(new Error('CORS origin not permitted'));
    }),
  );
}

const rateConfig = getRateLimitConfig();

export const generalRateLimiter = rateLimit({
  windowMs: rateConfig.windowMs,
  limit: rateConfig.generalMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a moment before trying again.',
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: rateConfig.windowMs,
  limit: rateConfig.aiMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'AI assistant rate limit reached. Please wait a minute before asking another question.',
  },
});

interface HttpBodyParserError extends Error {
  status?: number;
  statusCode?: number;
  type?: string;
}

export function errorHandler(
  err: HttpBodyParserError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err.message === 'CORS origin not permitted') {
    res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
    return;
  }

  if (err.type === 'entity.too.large' || err.status === 413) {
    res.status(413).json({ error: 'Request payload exceeds the maximum allowed size.' });
    return;
  }

  if (
    err instanceof SyntaxError &&
    (err.status === 400 || err.statusCode === 400 || err.type === 'entity.parse.failed')
  ) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }

  // Never leak stack traces, API keys, or environment details to clients
  const isProd = process.env.NODE_ENV === 'production';
  res.status(500).json({
    error: isProd ? 'An unexpected server error occurred.' : 'Internal server error',
  });
}
