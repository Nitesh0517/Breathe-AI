import type {
  AirQualityCurrent,
  AirQualityHourlyPoint,
  AqiCategoryKey,
  AqiInterpretation,
} from '../types/index.js';

export interface AqiCategoryMeta {
  key: AqiCategoryKey;
  label: string;
  min: number;
  max: number;
  shortGuidance: string;
}

export const US_AQI_CATEGORIES: AqiCategoryMeta[] = [
  {
    key: 'good',
    label: 'Good',
    min: 0,
    max: 50,
    shortGuidance: 'Air quality is generally satisfactory with minimal pollution risk for most people.',
  },
  {
    key: 'moderate',
    label: 'Moderate',
    min: 51,
    max: 100,
    shortGuidance: 'Air quality is acceptable, though unusually sensitive individuals may prefer lighter outdoor exertion.',
  },
  {
    key: 'sensitive',
    label: 'Unhealthy for Sensitive Groups',
    min: 101,
    max: 150,
    shortGuidance: 'Children, older adults, and sensitive groups should limit prolonged outdoor exertion.',
  },
  {
    key: 'unhealthy',
    label: 'Unhealthy',
    min: 151,
    max: 200,
    shortGuidance: 'Everyone may begin to experience irritation; shift vigorous workouts indoors.',
  },
  {
    key: 'very_unhealthy',
    label: 'Very Unhealthy',
    min: 201,
    max: 300,
    shortGuidance: 'Elevated smog alert: avoid prolonged outdoor exposure and keep indoor air filtered.',
  },
  {
    key: 'hazardous',
    label: 'Hazardous',
    min: 301,
    max: 5000,
    shortGuidance: 'Severe air pollution: stay indoors as much as practical and seal unfiltered drafts.',
  },
];

export function classifyUsAqi(usAqi: number | null | undefined): AqiCategoryMeta {
  if (typeof usAqi !== 'number' || !Number.isFinite(usAqi) || usAqi < 0) {
    return {
      key: 'unavailable',
      label: 'Unavailable',
      min: -1,
      max: -1,
      shortGuidance: 'Live US AQI reading is currently unavailable.',
    };
  }

  for (const cat of US_AQI_CATEGORIES) {
    if (usAqi <= cat.max) {
      return cat;
    }
  }
  return US_AQI_CATEGORIES[US_AQI_CATEGORIES.length - 1];
}

export function identifyDominantPollutant(current: Partial<AirQualityCurrent>): {
  name: string;
  value: number | null;
  unit: string;
  explanation: string;
} {
  // Approximate ratios relative to US/WHO 24h reference thresholds for comparative ranking
  const candidates: Array<{
    name: string;
    value: number | null;
    unit: string;
    reference: number;
    explanation: string;
  }> = [
    {
      name: 'PM2.5',
      value: current.pm25 ?? null,
      unit: 'µg/m³',
      reference: 15,
      explanation:
        'Fine inhalable particles (≤2.5 µm) from combustion, vehicle exhaust, and winter inversion smog that penetrate deep indoors.',
    },
    {
      name: 'PM10',
      value: current.pm10 ?? null,
      unit: 'µg/m³',
      reference: 45,
      explanation:
        'Coarse dust and smoke particles (≤10 µm) from road dust, construction, and biomass burning.',
    },
    {
      name: 'NO₂',
      value: current.nitrogenDioxide ?? null,
      unit: 'µg/m³',
      reference: 25,
      explanation:
        'Nitrogen dioxide mainly emitted by urban traffic and fossil-fuel combustion; spikes along busy corridors.',
    },
    {
      name: 'O₃',
      value: current.ozone ?? null,
      unit: 'µg/m³',
      reference: 100,
      explanation:
        'Ground-level ozone formed when sunlight reacts with traffic and industrial emissions, typically peaking in the afternoon.',
    },
    {
      name: 'SO₂',
      value: current.sulphurDioxide ?? null,
      unit: 'µg/m³',
      reference: 40,
      explanation:
        'Sulfur dioxide released by coal/oil combustion and industrial activity.',
    },
    {
      name: 'CO',
      value: current.carbonMonoxide ?? null,
      unit: 'µg/m³',
      reference: 4000,
      explanation:
        'Carbon monoxide from incomplete vehicle fuel combustion and unvented indoor heating or cooking.',
    },
  ];

  let top = candidates[0];
  let highestRatio = -1;

  for (const item of candidates) {
    if (typeof item.value === 'number' && Number.isFinite(item.value) && item.value >= 0) {
      const ratio = item.value / item.reference;
      if (ratio > highestRatio) {
        highestRatio = ratio;
        top = item;
      }
    }
  }

  if (highestRatio < 0) {
    return {
      name: 'Unavailable',
      value: null,
      unit: 'µg/m³',
      explanation: 'Pollutant concentration readings are unavailable for this timestamp.',
    };
  }

  return {
    name: top.name,
    value: top.value,
    unit: top.unit,
    explanation: top.explanation,
  };
}

export function computeHourlyTrend(
  hourly: AirQualityHourlyPoint[],
  currentAqi: number | null,
): 'improving' | 'worsening' | 'stable' | 'unknown' {
  const validFuture = hourly
    .map((point) => point.usAqi)
    .filter((val): val is number => typeof val === 'number' && Number.isFinite(val));

  if (validFuture.length < 4) {
    return 'unknown';
  }

  const baseline =
    typeof currentAqi === 'number' && Number.isFinite(currentAqi) ? currentAqi : validFuture[0];
  const nextSlice = validFuture.slice(1, 7);
  const avgNext = nextSlice.reduce((sum, v) => sum + v, 0) / nextSlice.length;
  const delta = avgNext - baseline;

  if (delta <= -12) return 'improving';
  if (delta >= 12) return 'worsening';
  return 'stable';
}

export function interpretAirQuality(
  current: AirQualityCurrent,
  hourly: AirQualityHourlyPoint[],
): AqiInterpretation {
  const category = classifyUsAqi(current.usAqi);
  const dominant = identifyDominantPollutant(current);
  const trend = computeHourlyTrend(hourly, current.usAqi);

  return {
    standard: 'US AQI',
    categoryKey: category.key,
    label: category.label,
    shortGuidance: category.shortGuidance,
    dominantPollutant: dominant.name,
    trend,
  };
}
