import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { clearOpenMeteoCaches } from '../services/openMeteoService.js';

describe('BreatheWise AI API Endpoints & Security Validation', () => {
  const app = createApp();
  const originalFetch = global.fetch;

  beforeEach(() => {
    clearOpenMeteoCaches();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
    delete process.env.GEMINI_API_KEY;
  });

  it('GET /api/health returns service status and enforces CORS policy', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.headers['x-content-type-options']).toBe('nosniff');

    const blockedCors = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted-origin.example.com');
    expect(blockedCors.status).toBe(403);
  });

  it('GET /api/cities validates query length and maps Open-Meteo geocoding results', async () => {
    const bad = await request(app).get('/api/cities?q=a');
    expect(bad.status).toBe(400);

    global.fetch = vi.fn().mockResolvedValue(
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

  it('GET /api/air-quality handles missing pollutants and validates coordinates', async () => {
    const invalid = await request(app).get('/api/air-quality?lat=120&lon=88');
    expect(invalid.status).toBe(400);

    global.fetch = vi.fn().mockResolvedValue(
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

    const res = await request(app).get('/api/air-quality?lat=22.5726&lon=88.3639&name=Kolkata');
    expect(res.status).toBe(200);
    expect(res.body.aqiStandard).toBe('US AQI');
    expect(res.body.current.usAqi).toBe(148);
    expect(res.body.current.pm10).toBeNull();
    expect(res.body.interpretation.label).toBe('Unhealthy for Sensitive Groups');
  });

  it('GET /api/air-quality reports failure cleanly without generating fake random AQI', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network down'));
    const res = await request(app).get('/api/air-quality?lat=22.5726&lon=88.3639');
    expect(res.status).toBe(502);
    expect(res.body.canUseDemo).toBe(true);
    expect(res.body.current).toBeUndefined();
  });

  it('POST /api/assistant validates input and falls back cleanly when GEMINI_API_KEY is absent', async () => {
    const invalid = await request(app).post('/api/assistant').send({ question: 'hi', location: 'Kolkata' });
    expect(invalid.status).toBe(400);

    const res = await request(app)
      .post('/api/assistant')
      .send({
        question: 'Is it safe to go jogging today?',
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

  it('POST /api/assistant uses Gemini SDK with structured JSON when GEMINI_API_KEY is configured', async () => {
    process.env.GEMINI_API_KEY = 'test_configured_gemini_key_12345';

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

    const fetchSpy = vi.fn().mockResolvedValue(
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
    expect(res.body.modelUsed).toBe('gemini-3-flash-preview');
    expect(res.body.situationSummary).toContain('199');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toContain('generateContent');
    expect(String(calledInit.body)).toContain('Kolkata, West Bengal');
    expect(String(calledInit.body)).toContain('199');
  });
});
