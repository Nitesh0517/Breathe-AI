import { describe, expect, it } from 'vitest';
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

describe('US AQI Interpretation & Pollutant Analysis', () => {
  it('classifies US AQI bands accurately and handles missing values', () => {
    expect(classifyUsAqi(32).label).toBe('Good');
    expect(classifyUsAqi(78).label).toBe('Moderate');
    expect(classifyUsAqi(135).label).toBe('Unhealthy for Sensitive Groups');
    expect(classifyUsAqi(175).label).toBe('Unhealthy');
    expect(classifyUsAqi(245).label).toBe('Very Unhealthy');
    expect(classifyUsAqi(350).label).toBe('Hazardous');
    expect(classifyUsAqi(null).key).toBe('unavailable');
    expect(classifyUsAqi(undefined).key).toBe('unavailable');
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

  it('computes hourly trend accurately', () => {
    const improving = Array.from({ length: 8 }, (_, idx) => ({
      time: `2026-01-01T0${idx}:00:00Z`,
      usAqi: 180 - idx * 10,
      pm25: 70,
      pm10: 110,
      nitrogenDioxide: 30,
      sulphurDioxide: 10,
      ozone: 40,
    }));
    expect(computeHourlyTrend(improving, 180)).toBe('improving');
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

  it('identifies the cleanest 2-hour forecast window', () => {
    const hourly = [
      { time: '2026-01-01T08:00:00Z', usAqi: 180, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T09:00:00Z', usAqi: 170, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T10:00:00Z', usAqi: 110, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T11:00:00Z', usAqi: 100, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
      { time: '2026-01-01T12:00:00Z', usAqi: 140, pm25: null, pm10: null, nitrogenDioxide: null, sulphurDioxide: null, ozone: null },
    ];
    const window = findBestOutdoorWindow(hourly);
    expect(window.available).toBe(true);
    expect(window.averageUsAqi).toBe(105);

    const severeHourly = hourly.map((pt) => ({ ...pt, usAqi: 185 }));
    const severeWindow = findBestOutdoorWindow(severeHourly);
    expect(severeWindow.note.toLowerCase()).toContain('avoid strenuous outdoor exercise');
  });

  it('produces complete structured fallback advice without fabricating data when readings are missing', () => {
    const advice = buildRuleBasedAssistantResponse({
      question: 'Should I keep my windows open?',
      location: 'Kolkata',
      airQuality: null,
      userProfile: { ageGroup: 'senior', preferredTravel: 'public_transport' },
      fallbackReason: 'Test fallback',
    });

    expect(advice.source).toBe('rule-based-fallback');
    expect(advice.situationSummary.toLowerCase()).toContain('unavailable');
    expect(advice.recommendedActions.length).toBeGreaterThanOrEqual(3);
    expect(advice.indoorProtection.some((tip) => tip.toLowerCase().includes('houseplants'))).toBe(true);
  });
});
