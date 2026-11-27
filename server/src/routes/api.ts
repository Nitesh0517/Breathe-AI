import { Router } from 'express';
import {
  airQualityQuerySchema,
  assistantRequestSchema,
  citySearchQuerySchema,
  decisionRequestSchema,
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

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'breathewise-ai-api',
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' &&
        process.env.GEMINI_API_KEY.length >= 15,
    ),
  });
});

apiRouter.get('/cities', async (req, res, next) => {
  try {
    const parsed = citySearchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid city search query.',
      });
      return;
    }

    const cities = await searchCities(parsed.data.q);
    res.json({
      query: parsed.data.q,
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
    next(err);
  }
});

apiRouter.get('/air-quality', async (req, res, next) => {
  try {
    const parsed = airQualityQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid coordinates provided.',
      });
      return;
    }

    if (parsed.data.demo === 'true') {
      res.json(getDemonstrationAirQuality(parsed.data.name || 'Kolkata, West Bengal, India'));
      return;
    }

    const payload = await fetchAirQuality({
      latitude: parsed.data.lat,
      longitude: parsed.data.lon,
      locationName: parsed.data.name,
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
    next(err);
  }
});

apiRouter.get('/air-quality/demo', (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name.slice(0, 120) : undefined;
  res.json(getDemonstrationAirQuality(name));
});

apiRouter.post('/decisions', (req, res) => {
  const parsed = decisionRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid decision request payload.',
    });
    return;
  }

  const result = runDecisionEngine(
    parsed.data.airQuality as Parameters<typeof runDecisionEngine>[0],
    parsed.data.userProfile,
  );
  res.json(result);
});

apiRouter.post('/assistant', aiRateLimiter, async (req, res, next) => {
  try {
    const parsed = assistantRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid assistant request payload.',
      });
      return;
    }

    const advice = await generateAssistantAdvice(
      parsed.data as AssistantRequestPayload,
    );
    res.json(advice);
  } catch (err) {
    next(err);
  }
});
