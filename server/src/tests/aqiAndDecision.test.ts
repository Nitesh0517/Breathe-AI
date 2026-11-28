import { describe, expect, it, vi } from 'vitest';
import {
  classifyUsAqi,
  computeHourlyTrend,
  identifyDominantPollutant,
} from '../utils/aqi.js';
import {
  buildRuleBasedAssistantResponse,
  findBestOutdoorWindow,
  runDecisionEngine,
} from '../services/decisionEngine.js';
import { getDemonstrationAirQuality } from '../services/openMeteoService.js';
import { TtlCache } from '../utils/cache.js';

describe('US AQI Interpretation & Pollutant Analysis', () => {
  it('classifies US AQI bands accurately and handles missing or non-finite values', () => {
    expect(classifyUsAqi(32).label).toBe('Good');
    expect(classifyUsAqi(78).label).toBe('Moderate');
    expect(classifyUsAqi(135).label).toBe('Unhealthy for Sensitive Groups');
    expect(classifyUsAqi(175).label).toBe('Unhealthy');
    expect(classifyUsAqi(245).label).toBe('Very Unhealthy');
    expect(classifyUsAqi(350).label).toBe('Hazardous');
    expect(classifyUsAqi(null).key).toBe('unavailable');
    expect(classifyUsAqi(undefined).key).toBe('unavailable');
    expect(classifyUsAqi(Number.NaN).key).toBe('unavailable');
    expect(classifyUsAqi(-5).key).toBe('unavailable');
  });

  it('identifies dominant pollutant even when some readings are null', () => {
    const dominant = identifyDominantPollutant({
      pm25: 68.5,
      pm10: null,
      nitrogenDioxide: 30,
      ozone: null,
      sulphurDioxide: null,
      carbonMonoxide: null,
    });
    expect(dominant.name).toBe('PM2.5');
    expect(dominant.value).toBe(68.5);

    const allMissing = identifyDominantPollutant({});
    expect(allMissing.name).toBe('Unavailable');
    expect(allMissing.value).toBeNull();
  });

  it('computes improving, worsening, stable, and unknown hourly trends accurately', () => {
    const makePoints = (aqiValues: number[]) =>
      aqiValues.map((usAqi, idx) => ({
        time: `2026-01-01T0${idx}:00:00Z`,
        usAqi,
        pm25: 50,
        pm10: 80,
        nitrogenDioxide: 25,
        sulphurDioxide: 10,
        ozone: 40,
      }));

    expect(computeHourlyTrend(makePoints([180, 170, 160, 150, 140, 130, 120]), 180)).toBe('improving');
    expect(computeHourlyTrend(makePoints([80, 95, 110, 120, 130, 140, 150]), 80)).toBe('worsening');
    expect(computeHourlyTrend(makePoints([90, 92, 91, 89, 93, 90, 91]), 90)).toBe('stable');
    expect(computeHourlyTrend(makePoints([90, 95]), 90)).toBe('unknown');
  });
});

describe('Smart Decision Engine', () => {
  it('recommends indoor shift for cyclists during severe US AQI', () => {
    const demo = getDemonstrationAirQuality('Kolkata, West Bengal, India');
    const decision = runDecisionEngine(demo, {
      ageGroup: 'adult',
      lifestyle: 'working_professional',
      activities: ['cycling', 'commuting'],
      concerns: ['outdoor_pollution'],
      preferredTravel: 'cycling',
    });

    expect(decision.aqiStandard).toBe('US AQI');
    expect(decision.ventilationGuidance.shouldOpenWindows).toBe(false);
    expect(decision.mobilityGuidance.headline.toLowerCase()).toContain('pause');
    expect(decision.dailyPlan).toHaveLength(3);
    expect(decision.dailyPlan.every((item) => item.why.length > 15)).toBe(true);
  });

  it('opens cross-ventilation on Good AQI days and advises shifting private vehicles', () => {
    const decision = runDecisionEngine(
      {
        location: {
          name: 'Test City',
          latitude: 12.9,
          longitude: 77.6,
          timezone: 'Asia/Kolkata',
        },
        current: {
          time: '2026-11-28T10:00:00Z',
          usAqi: 38,
          pm25: 10,
          pm10: 18,
          carbonMonoxide: 250,
          nitrogenDioxide: 14,
          sulphurDioxide: 4,
          ozone: 32,
        },
        hourly: [],
      },
      {
        ageGroup: 'child',
        preferredTravel: 'private_vehicle',
        activities: ['walking'],
      },
    );

    expect(decision.riskLevel).toBe('good');
    expect(decision.ventilationGuidance.shouldOpenWindows).toBe(true);
    expect(decision.mobilityGuidance.headline.toLowerCase()).toContain('shift solo car');
    expect(decision.dailySummary).toContain('child');
  });

  it('identifies the cleanest 2-hour forecast window and handles insufficient data', () => {
    const hourly = [
      { time: '2026-01-01T08:00:00Z', usAqi: 180, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T09:00:00Z', usAqi: 170, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T10:00:00Z', usAqi: 110, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T11:00:00Z', usAqi: 100, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T12:00:00Z', usAqi: 140, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
    ];
    const window = findBestOutdoorWindow(hourly, 'UTC');
    expect(window.available).toBe(true);
    expect(window.averageUsAqi).toBe(105);
    expect(window.windowLabel).toContain('10:00 AM');

    const severeHourly = hourly.map((pt) => ({ ...pt, usAqi: 185 }));
    const severeWindow = findBestOutdoorWindow(severeHourly);
    expect(severeWindow.note.toLowerCase()).toContain('avoid strenuous outdoor exercise');

    const insufficient = findBestOutdoorWindow(hourly.slice(0, 1));
    expect(insufficient.available).toBe(false);
    expect(insufficient.averageUsAqi).toBeNull();
  });

  it('produces complete structured fallback advice without fabricating data when readings are missing', () => {
    const advice = buildRuleBasedAssistantResponse({
      question: 'Should I keep my windows open? What about PM2.5?',
      location: 'Kolkata',
      airQuality: null,
      userProfile: { ageGroup: 'senior', preferredTravel: 'public_transport' },
      fallbackReason: 'Test fallback',
    });

    expect(advice.source).toBe('rule-based-fallback');
    expect(advice.situationSummary.toLowerCase()).toContain('unavailable');
    expect(advice.recommendedActions.length).toBeGreaterThanOrEqual(4);
    expect(advice.indoorProtection.some((tip) => tip.toLowerCase().includes('houseplants'))).toBe(true);
  });
});

describe('TtlCache', () => {
  it('stores, expires, updates, and evicts entries cleanly', () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(1000, 2);

    cache.set('a', '1');
    cache.set('b', '2');
    expect(cache.get('a')).toBe('1');
    // Updating existing key should not evict 'a'
    cache.set('b', '2-updated');
    expect(cache.get('a')).toBe('1');
    expect(cache.get('b')).toBe('2-updated');

    // Adding third key evicts oldest ('a')
    cache.set('c', '3');
    expect(cache.get('a')).toBeNull();
    expect(cache.get('c')).toBe('3');

    // TTL expiration
    vi.advanceTimersByTime(1500);
    expect(cache.get('b')).toBeNull();
    expect(cache.get('c')).toBeNull();
    vi.useRealTimers();
  });
});
