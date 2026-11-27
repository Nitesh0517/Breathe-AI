import type {
  AirQualityPayload,
  AssistantStructuredResponse,
  CityLocation,
  DecisionEngineOutput,
  UserProfile,
} from '@/types';

const API_BASE = `${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')}/api`;
const AIR_QUALITY_CACHE_TTL_MS = 3 * 60 * 1000;
const CITY_CACHE_TTL_MS = 10 * 60 * 1000;

const airQualityMemoryCache = new Map<
  string,
  { data: AirQualityPayload; expiresAt: number }
>();
const cityMemoryCache = new Map<string, { data: CityLocation[]; expiresAt: number }>();

export function clearClientApiCache(): void {
  airQualityMemoryCache.clear();
  cityMemoryCache.clear();
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly canUseDemo?: boolean;

  constructor(message: string, status: number, canUseDemo?: boolean) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.canUseDemo = canUseDemo;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      throw new ApiClientError(
        typeof data.error === 'string'
          ? data.error
          : `Request failed with HTTP ${response.status}`,
        response.status,
        Boolean(data.canUseDemo),
      );
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiClientError('Request timed out. Please try again.', 504, true);
    }
    throw new ApiClientError('Network error while contacting BreatheWise server.', 503, true);
  } finally {
    clearTimeout(timeout);
  }
}

export async function searchCitiesApi(query: string): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const cacheKey = trimmed.toLowerCase();
  const cached = cityMemoryCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const data = await requestJson<{ results: CityLocation[] }>(
    `${API_BASE}/cities?q=${encodeURIComponent(trimmed)}`,
  );
  cityMemoryCache.set(cacheKey, {
    data: data.results,
    expiresAt: Date.now() + CITY_CACHE_TTL_MS,
  });
  return data.results;
}

export async function fetchAirQualityApi(params: {
  latitude: number;
  longitude: number;
  name: string;
  demo?: boolean;
  forceRefresh?: boolean;
}): Promise<AirQualityPayload> {
  const cacheKey = `${params.latitude.toFixed(3)},${params.longitude.toFixed(3)},${Boolean(params.demo)}`;
  if (!params.forceRefresh) {
    const cached = airQualityMemoryCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return {
        ...cached.data,
        location: {
          ...cached.data.location,
          name: params.name,
        },
      };
    }
  }

  const query = new URLSearchParams({
    lat: String(params.latitude),
    lon: String(params.longitude),
    name: params.name,
  });
  if (params.demo) {
    query.set('demo', 'true');
  }
  const result = await requestJson<AirQualityPayload>(
    `${API_BASE}/air-quality?${query.toString()}`,
  );
  airQualityMemoryCache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + AIR_QUALITY_CACHE_TTL_MS,
  });
  return result;
}

export async function fetchDemoAirQualityApi(name: string): Promise<AirQualityPayload> {
  return requestJson<AirQualityPayload>(
    `${API_BASE}/air-quality/demo?name=${encodeURIComponent(name)}`,
  );
}

export async function fetchDecisionPlanApi(params: {
  airQuality: AirQualityPayload | null;
  userProfile: UserProfile;
}): Promise<DecisionEngineOutput> {
  return requestJson<DecisionEngineOutput>(`${API_BASE}/decisions`, {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function askAssistantApi(params: {
  question: string;
  location: string;
  airQuality: AirQualityPayload | null;
  userProfile: UserProfile;
}): Promise<AssistantStructuredResponse> {
  return requestJson<AssistantStructuredResponse>(`${API_BASE}/assistant`, {
    method: 'POST',
    body: JSON.stringify({
      question: params.question,
      location: params.location,
      airQuality: params.airQuality,
      userProfile: params.userProfile,
      forecast: params.airQuality?.hourly ?? null,
    }),
  });
}
