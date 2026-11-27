import type {
  AirQualityCurrent,
  AirQualityHourlyPoint,
  AirQualityPayload,
  CityLocation,
} from '../types/index.js';
import { interpretAirQuality } from '../utils/aqi.js';
import { TtlCache } from '../utils/cache.js';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REQUEST_TIMEOUT_MS = 8500;

const geocodeCache = new TtlCache<CityLocation[]>(30 * 60 * 1000, 150);
const airQualityCache = new TtlCache<AirQualityPayload>(5 * 60 * 1000, 100);

export class ExternalApiError extends Error {
  readonly statusCode: number;
  readonly provider: string;

  constructor(message: string, statusCode = 502, provider = 'Open-Meteo') {
    super(message);
    this.name = 'ExternalApiError';
    this.statusCode = statusCode;
    this.provider = provider;
  }
}

async function fetchWithTimeout(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BreatheWise-AI/1.0',
      },
    });
    return response;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ExternalApiError('Upstream weather/air-quality service timed out.', 504);
    }
    throw new ExternalApiError('Unable to reach upstream Open-Meteo service.', 502);
  } finally {
    clearTimeout(timer);
  }
}

function toNullableNumber(val: unknown): number | null {
  return typeof val === 'number' && Number.isFinite(val) ? Math.round(val * 10) / 10 : null;
}

interface RawGeocodingResult {
  id?: number;
  name?: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export async function searchCities(query: string): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const cacheKey = trimmed.toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  });

  const response = await fetchWithTimeout(`${GEOCODING_ENDPOINT}?${params.toString()}`);
  if (!response.ok) {
    throw new ExternalApiError(`Open-Meteo Geocoding returned HTTP ${response.status}`, 502);
  }

  const data = (await response.json()) as { results?: RawGeocodingResult[] };
  const rawResults = Array.isArray(data.results) ? data.results : [];

  const formatted: CityLocation[] = rawResults
    .filter(
      (item): item is Required<Pick<RawGeocodingResult, 'name' | 'latitude' | 'longitude'>> &
        RawGeocodingResult =>
        typeof item.name === 'string' &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number',
    )
    .map((item, idx) => {
      const country = item.country ?? 'Unknown';
      const parts = [item.name, item.admin1, country].filter(Boolean);
      return {
        id: item.id ?? idx + 1,
        name: item.name,
        admin1: item.admin1,
        country,
        countryCode: item.country_code,
        latitude: item.latitude,
        longitude: item.longitude,
        timezone: item.timezone,
        displayName: parts.join(', '),
      };
    });

  geocodeCache.set(cacheKey, formatted);
  return formatted;
}

interface RawAirQualityResponse {
  timezone?: string;
  current?: {
    time?: string;
    us_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
    carbon_monoxide?: number | null;
    nitrogen_dioxide?: number | null;
    sulphur_dioxide?: number | null;
    ozone?: number | null;
  };
  hourly?: {
    time?: string[];
    us_aqi?: Array<number | null>;
    pm2_5?: Array<number | null>;
    pm10?: Array<number | null>;
    nitrogen_dioxide?: Array<number | null>;
    sulphur_dioxide?: Array<number | null>;
    ozone?: Array<number | null>;
  };
}

export async function fetchAirQuality(options: {
  latitude: number;
  longitude: number;
  locationName?: string;
}): Promise<AirQualityPayload> {
  const lat = Number(options.latitude.toFixed(4));
  const lon = Number(options.longitude.toFixed(4));
  const locationName = options.locationName?.trim() || `${lat}, ${lon}`;
  const cacheKey = `${lat},${lon}`;

  const cached = airQualityCache.get(cacheKey);
  if (cached) {
    return {
      ...cached,
      location: {
        ...cached.location,
        name: locationName,
      },
    };
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      'us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone',
    hourly: 'us_aqi,pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone',
    timezone: 'auto',
    forecast_days: '2',
  });

  const response = await fetchWithTimeout(`${AIR_QUALITY_ENDPOINT}?${params.toString()}`);
  if (!response.ok) {
    throw new ExternalApiError(`Open-Meteo Air Quality returned HTTP ${response.status}`, 502);
  }

  const raw = (await response.json()) as RawAirQualityResponse;
  if (!raw.current) {
    throw new ExternalApiError('Open-Meteo Air Quality response did not include current metrics.', 502);
  }

  const current: AirQualityCurrent = {
    time: raw.current.time ?? new Date().toISOString(),
    usAqi: toNullableNumber(raw.current.us_aqi),
    pm25: toNullableNumber(raw.current.pm2_5),
    pm10: toNullableNumber(raw.current.pm10),
    carbonMonoxide: toNullableNumber(raw.current.carbon_monoxide),
    nitrogenDioxide: toNullableNumber(raw.current.nitrogen_dioxide),
    sulphurDioxide: toNullableNumber(raw.current.sulphur_dioxide),
    ozone: toNullableNumber(raw.current.ozone),
  };

  const times = Array.isArray(raw.hourly?.time) ? raw.hourly.time : [];
  // Find index closest to current timestamp so forecast represents upcoming 24h
  const currentTs = Date.parse(current.time);
  let startIndex = 0;
  if (!Number.isNaN(currentTs) && times.length > 0) {
    const foundIdx = times.findIndex((t) => Date.parse(t) >= currentTs - 30 * 60 * 1000);
    if (foundIdx >= 0) startIndex = foundIdx;
  }

  const endIndex = Math.min(times.length, startIndex + 24);
  const hourly: AirQualityHourlyPoint[] = [];
  for (let i = startIndex; i < endIndex; i++) {
    hourly.push({
      time: times[i],
      usAqi: toNullableNumber(raw.hourly?.us_aqi?.[i]),
      pm25: toNullableNumber(raw.hourly?.pm2_5?.[i]),
      pm10: toNullableNumber(raw.hourly?.pm10?.[i]),
      nitrogenDioxide: toNullableNumber(raw.hourly?.nitrogen_dioxide?.[i]),
      sulphurDioxide: toNullableNumber(raw.hourly?.sulphur_dioxide?.[i]),
      ozone: toNullableNumber(raw.hourly?.ozone?.[i]),
    });
  }

  const interpretation = interpretAirQuality(current, hourly);
  const payload: AirQualityPayload = {
    location: {
      name: locationName,
      latitude: lat,
      longitude: lon,
      timezone: raw.timezone ?? 'auto',
    },
    aqiStandard: 'US AQI',
    current,
    hourly,
    interpretation,
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo Air Quality API (CAMS Atmospheric Data)',
    isDemonstration: false,
  };

  airQualityCache.set(cacheKey, payload);
  return payload;
}

/**
 * Deterministic, clearly labelled demonstration snapshot for offline/sandbox review.
 * Never generated randomly and never masked as live API data.
 */
export function getDemonstrationAirQuality(locationName = 'Kolkata, West Bengal, India'): AirQualityPayload {
  const now = new Date();
  now.setMinutes(0, 0, 0);

  const current: AirQualityCurrent = {
    time: now.toISOString(),
    usAqi: 162,
    pm25: 74.5,
    pm10: 128.0,
    carbonMonoxide: 840.0,
    nitrogenDioxide: 46.2,
    sulphurDioxide: 14.8,
    ozone: 52.0,
  };

  // Fixed representative winter diurnal curve (higher morning/evening, slight afternoon dip)
  const curveOffsets = [0, 6, 4, -8, -18, -28, -34, -36, -30, -22, -12, -2, 8, 16, 18, 14, 10, 6, 2, -4, -8, -10, -6, 0];
  const hourly: AirQualityHourlyPoint[] = curveOffsets.map((offset, idx) => {
    const dt = new Date(now.getTime() + idx * 60 * 60 * 1000);
    const aqi = Math.max(40, Math.round(current.usAqi! + offset));
    return {
      time: dt.toISOString(),
      usAqi: aqi,
      pm25: Math.round(Math.max(15, current.pm25! + offset * 0.45) * 10) / 10,
      pm10: Math.round(Math.max(25, current.pm10! + offset * 0.7) * 10) / 10,
      nitrogenDioxide: Math.round(Math.max(12, current.nitrogenDioxide! + offset * 0.2) * 10) / 10,
      sulphurDioxide: current.sulphurDioxide,
      ozone: Math.round(Math.max(20, current.ozone! - offset * 0.3) * 10) / 10,
    };
  });

  const interpretation = interpretAirQuality(current, hourly);
  return {
    location: {
      name: locationName,
      latitude: 22.5726,
      longitude: 88.3639,
      timezone: 'Asia/Kolkata',
    },
    aqiStandard: 'US AQI',
    current,
    hourly,
    interpretation,
    fetchedAt: new Date().toISOString(),
    source: 'BreatheWise Demonstration Snapshot (Offline Fallback)',
    isDemonstration: true,
    notice:
      'Demonstration Mode active: live Open-Meteo API could not be reached. Displaying clearly marked sample winter smog profile rather than live readings.',
  };
}

export function clearOpenMeteoCaches(): void {
  geocodeCache.clear();
  airQualityCache.clear();
}
