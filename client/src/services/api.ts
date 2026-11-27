import type {
  AirQualityPayload,
  AssistantStructuredResponse,
  CityLocation,
  DecisionEngineOutput,
  UserProfile,
} from '@/types';

const API_BASE = '/api';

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
        typeof data.error === 'string' ? data.error : `Request failed with HTTP ${response.status}`,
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
  const data = await requestJson<{ results: CityLocation[] }>(
    `${API_BASE}/cities?q=${encodeURIComponent(trimmed)}`,
  );
  return data.results;
}

export async function fetchAirQualityApi(params: {
  latitude: number;
  longitude: number;
  name: string;
  demo?: boolean;
}): Promise<AirQualityPayload> {
  const query = new URLSearchParams({
    lat: String(params.latitude),
    lon: String(params.longitude),
    name: params.name,
  });
  if (params.demo) {
    query.set('demo', 'true');
  }
  return requestJson<AirQualityPayload>(`${API_BASE}/air-quality?${query.toString()}`);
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
