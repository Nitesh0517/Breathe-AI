import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { clearOpenMeteoCaches } from '../services/openMeteoService.js';

describe('BreatheWise AI API Endpoints & Security Validation', () => {
  const app = createApp();
  const originalFetch = global.fetch;
  const originalGeminiModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    clearOpenMeteoCaches();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
    delete process.env.GEMINI_API_KEY;
    if (originalGeminiModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalGeminiModel;
    }
  });

  it('GET /api/health returns service status, security headers, and never leaks secrets', async () => {
    const secret = 'AIzaSyFakeTestSecretKeyValue123456';
    process.env.GEMINI_API_KEY = secret;

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.aiConfigured).toBe(true);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(JSON.stringify(res.body)).not.toContain(secret);

    const blockedCors = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted-origin.example.com');
    expect(blockedCors.status).toBe(403);
  });

  it('returns 404 JSON for unknown API routes and 400 JSON for malformed JSON payloads', async () => {
    const notFound = await request(app).get('/api/nonexistent-endpoint');
    expect(notFound.status).toBe(404);
    expect(notFound.body.error).toBe('API endpoint not found.');

    const malformed = await request(app)
      .post('/api/decisions')
      .set('Content-Type', 'application/json')
      .send('{"broken": ');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error).toContain('Malformed JSON');
  });

  it('GET /api/cities validates query length, handles upstream errors, and maps geocoding results', async () => {
    const bad = await request(app).get('/api/cities?q=a');
    expect(bad.status).toBe(400);

    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response('Upstream failure', { status: 503 }),
    );
    const upstreamFail = await request(app).get('/api/cities?q=Kolkata');
    expect(upstreamFail.status).toBe(502);

    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          results: [
            {
              id: 1275004,
              name: 'Kolkata',
              admin1: 'West Bengal',
              country: 'India',
              country_code: 'IN',
              latitude: 22.5626,
              longitude: 88.363,
              timezone: 'Asia/Kolkata',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const res = await request(app).get('/api/cities?q=Kolkata');
    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(1);
    expect(res.body.results[0].displayName).toBe('Kolkata, West Bengal, India');
  });

  it('GET /api/air-quality handles missing pollutants, caching, demo endpoint, and validates coordinates', async () => {
    const invalid = await request(app).get('/api/air-quality?lat=120&lon=88');
    expect(invalid.status).toBe(400);

    const demoDirect = await request(app).get('/api/air-quality/demo?name=Delhi');
    expect(demoDirect.status).toBe(200);
    expect(demoDirect.body.isDemonstration).toBe(true);
    expect(demoDirect.body.location.name).toBe('Delhi');

    const demoViaQuery = await request(app).get('/api/air-quality?lat=22.57&lon=88.36&demo=true&name=Kolkata');
    expect(demoViaQuery.status).toBe(200);
    expect(demoViaQuery.body.isDemonstration).toBe(true);

    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          timezone: 'Asia/Kolkata',
          current: {
            time: '2026-11-28T01:00',
            us_aqi: 148,
            pm2_5: 55.2,
            pm10: null,
            carbon_monoxide: 620,
            nitrogen_dioxide: null,
            sulphur_dioxide: 11.4,
            ozone: 42.1,
          },
          hourly: {
            time: ['2026-11-28T01:00', '2026-11-28T02:00', '2026-11-28T03:00', '2026-11-28T04:00'],
            us_aqi: [148, 142, 136, 130],
            pm2_5: [55.2, 52.0, 49.0, 45.0],
            pm10: [null, null, null, null],
            nitrogen_dioxide: [null, null, null, null],
            sulphur_dioxide: [11.4, 11.0, 10.5, 10.0],
            ozone: [42.1, 41.0, 40.0, 39.0],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    global.fetch = fetchSpy;

    const res = await request(app).get('/api/air-quality?lat=22.5726&lon=88.3639&name=Kolkata');
    expect(res.status).toBe(200);
    expect(res.body.aqiStandard).toBe('US AQI');
    expect(res.body.current.usAqi).toBe(148);
    expect(res.body.current.pm10).toBeNull();
    expect(res.body.interpretation.label).toBe('Unhealthy for Sensitive Groups');

    // Second request within TTL uses server cache
    const cachedRes = await request(app).get('/api/air-quality?lat=22.5726&lon=88.3639&name=Kolkata+Cache');
    expect(cachedRes.status).toBe(200);
    expect(cachedRes.body.location.name).toBe('Kolkata Cache');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('GET /api/air-quality reports network failure & upstream timeout cleanly without fake AQI', async () => {
    global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network down'));
    const res = await request(app).get('/api/air-quality?lat=22.5726&lon=88.3639');
    expect(res.status).toBe(502);
    expect(res.body.canUseDemo).toBe(true);
    expect(res.body.current).toBeUndefined();

    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    global.fetch = vi.fn().mockRejectedValueOnce(abortErr);
    const timeoutRes = await request(app).get('/api/air-quality?lat=10&lon=20');
    expect(timeoutRes.status).toBe(504);
    expect(timeoutRes.body.canUseDemo).toBe(true);
  });

  it('POST /api/decisions validates inputs and returns personalized Decision Engine output', async () => {
    const invalid = await request(app).post('/api/decisions').send({
      airQuality: {
        location: { name: 'Bad', latitude: 999, longitude: 0, timezone: 'UTC' },
      },
    });
    expect(invalid.status).toBe(400);

    const valid = await request(app).post('/api/decisions').send({
      airQuality: {
        current: { usAqi: 168, pm25: 80, pm10: 120 },
      },
      userProfile: {
        ageGroup: 'senior',
        preferredTravel: 'cycling',
      },
    });
    expect(valid.status).toBe(200);
    expect(valid.body.aqiStandard).toBe('US AQI');
    expect(valid.body.riskLevel).toBe('unhealthy');
    expect(valid.body.dailyPlan).toHaveLength(3);
  });

  it('POST /api/assistant validates input and falls back cleanly when GEMINI_API_KEY is absent', async () => {
    const invalid = await request(app).post('/api/assistant').send({ question: 'hi', location: 'Kolkata' });
    expect(invalid.status).toBe(400);

    const res = await request(app)
      .post('/api/assistant')
      .send({
        question: 'Is it safe\u0000 to go jogging today?',
        location: 'Kolkata, West Bengal',
        airQuality: {
          current: {
            time: '2026-11-28T01:00',
            usAqi: 165,
            pm25: 76,
            pm10: 120,
          },
        },
        userProfile: {
          ageGroup: 'adult',
          lifestyle: 'working_professional',
          activities: ['outdoor_exercise'],
          preferredTravel: 'public_transport',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('rule-based-fallback');
    expect(res.body.situationSummary).toContain('US AQI');
    expect(Array.isArray(res.body.recommendedActions)).toBe(true);
    expect(res.body.outdoorActivityGuidance.toLowerCase()).toContain('avoid');
  });

  it('POST /api/assistant uses Gemini SDK and retries fallback models or falls back on malformed JSON', async () => {
    const testKey = 'test_configured_gemini_key_12345';
    process.env.GEMINI_API_KEY = testKey;
    process.env.GEMINI_MODEL = 'gemini-3-flash-preview';

    const geminiPayload = {
      situationSummary: 'Kolkata US AQI is 199 (Unhealthy) right now.',
      pollutionAnalysis: 'PM2.5 is 110 µg/m³ and PM10 is 115 µg/m³.',
      recommendedActions: [
        { action: 'Move jogging indoors', reason: 'High PM2.5 increases inhalation exposure.' },
      ],
      indoorProtection: ['Keep street-facing windows closed and use kitchen exhaust.'],
      outdoorActivityGuidance: 'Avoid strenuous outdoor jogging until US AQI improves.',
      sustainableAlternatives: ['Choose metro or carpooling over solo driving.'],
      environmentalImpactExplanation: 'Shared transit cuts urban NO2 and particulate emissions.',
    };

    // First model returns 404 (not found) -> retries second model (gemini-2.5-flash) and succeeds
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 404, message: 'Model not found' } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  role: 'model',
                  parts: [{ text: JSON.stringify(geminiPayload) }],
                },
                finishReason: 'STOP',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    global.fetch = fetchSpy;

    const res = await request(app)
      .post('/api/assistant')
      .send({
        question: 'Is it safe to go jogging today?',
        location: 'Kolkata, West Bengal',
        airQuality: {
          current: {
            time: '2026-11-28T02:00',
            usAqi: 199,
            pm25: 110,
            pm10: 115,
          },
          hourly: [
            {
              time: '2026-11-28T03:00',
              usAqi: 190,
              pm25: 102,
              pm10: 110,
            },
          ],
        },
        userProfile: {
          ageGroup: 'adult',
          lifestyle: 'working_professional',
          activities: ['outdoor_exercise'],
          preferredTravel: 'public_transport',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('gemini');
    expect(res.body.modelUsed).toBe('gemini-2.5-flash');
    expect(res.body.situationSummary).toContain('199');
    expect(JSON.stringify(res.body)).not.toContain(testKey);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    // Malformed Gemini JSON falls back cleanly to rule-based engine
    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                role: 'model',
                parts: [{ text: '{"situationSummary":"incomplete"}' }],
              },
              finishReason: 'STOP',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const malformedFallback = await request(app)
      .post('/api/assistant')
      .send({
        question: 'Should I open windows?',
        location: 'Kolkata',
        airQuality: { current: { usAqi: 170, pm25: 82 } },
      });

    expect(malformedFallback.status).toBe(200);
    expect(malformedFallback.body.source).toBe('rule-based-fallback');
    expect(malformedFallback.body.recommendedActions.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(malformedFallback.body)).not.toContain(testKey);
  });
});
