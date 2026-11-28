import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ZodType, ZodTypeDef } from 'zod';
import { isGeminiConfigured } from '../config/env.js';
import {
  airQualityQuerySchema,
  assistantRequestSchema,
  citySearchQuerySchema,
  decisionRequestSchema,
  demoAirQualityQuerySchema,
} from '../middleware/validate.js';
import { aiRateLimiter } from '../middleware/security.js';
import {
  ExternalApiError,
  fetchAirQuality,
  getDemonstrationAirQuality,
  searchCities,
} from '../services/openMeteoService.js';
import { runDecisionEngine } from '../services/decisionEngine.js';
import { generateAssistantAdvice } from '../services/geminiService.js';
import type { AssistantRequestPayload } from '../types/index.js';

export const apiRouter = Router();

// Prevent proxies/browsers from caching sensitive or real-time API JSON responses
apiRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

function parseInput<TOutput, TInput>(
  schema: ZodType<TOutput, ZodTypeDef, TInput>,
  payload: unknown,
  res: Response,
  fallbackMessage: string,
): TOutput | null {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || fallbackMessage,
    });
    return null;
  }
  return parsed.data;
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res, next).catch(next);
  };
}

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'breathewise-ai-api',
    timestamp: new Date().toISOString(),
    aiConfigured: isGeminiConfigured(),
  });
});

apiRouter.get(
  '/cities',
  asyncHandler(async (req, res) => {
    const query = parseInput(
      citySearchQuerySchema,
      req.query,
      res,
      'Invalid city search query.',
    );
    if (!query) return;

    try {
      const cities = await searchCities(query.q);
      res.json({
        query: query.q,
        results: cities,
        source: 'Open-Meteo Geocoding API',
      });
    } catch (err) {
      if (err instanceof ExternalApiError) {
        res.status(err.statusCode).json({
          error: err.message,
          provider: err.provider,
        });
        return;
      }
      throw err;
    }
  }),
);

apiRouter.get(
  '/air-quality',
  asyncHandler(async (req, res) => {
    const query = parseInput(
      airQualityQuerySchema,
      req.query,
      res,
      'Invalid coordinates provided.',
    );
    if (!query) return;

    if (query.demo === 'true') {
      res.json(getDemonstrationAirQuality(query.name || 'Kolkata, West Bengal, India'));
      return;
    }

    try {
      const payload = await fetchAirQuality({
        latitude: query.lat,
        longitude: query.lon,
        locationName: query.name,
      });
      res.json(payload);
    } catch (err) {
      if (err instanceof ExternalApiError) {
        res.status(err.statusCode).json({
          error: err.message,
          provider: err.provider,
          canUseDemo: true,
        });
        return;
      }
      throw err;
    }
  }),
);

apiRouter.get('/air-quality/demo', (req, res) => {
  const query = parseInput(
    demoAirQualityQuerySchema,
    req.query,
    res,
    'Invalid demonstration location query.',
  );
  if (!query) return;

  res.json(getDemonstrationAirQuality(query.name));
});

apiRouter.post('/decisions', (req, res) => {
  const body = parseInput(
    decisionRequestSchema,
    req.body,
    res,
    'Invalid decision request payload.',
  );
  if (!body) return;

  const result = runDecisionEngine(
    body.airQuality as Parameters<typeof runDecisionEngine>[0],
    body.userProfile,
  );
  res.json(result);
});

apiRouter.post(
  '/assistant',
  aiRateLimiter,
  asyncHandler(async (req, res) => {
    const body = parseInput(
      assistantRequestSchema,
      req.body,
      res,
      'Invalid assistant request payload.',
    );
    if (!body) return;

    const advice = await generateAssistantAdvice(body as AssistantRequestPayload);
    res.json(advice);
  }),
);
