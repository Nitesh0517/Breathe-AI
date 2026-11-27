export type AgeGroup = 'child' | 'adult' | 'senior';
export type Lifestyle = 'student' | 'working_professional' | 'outdoor_worker' | 'homemaker';
export type ActivityType =
  | 'outdoor_exercise'
  | 'walking'
  | 'cycling'
  | 'commuting'
  | 'indoor_work';
export type ConcernType =
  | 'outdoor_pollution'
  | 'indoor_pollution'
  | 'family_protection'
  | 'sustainable_lifestyle';
export type TravelMethod =
  | 'public_transport'
  | 'walking'
  | 'cycling'
  | 'carpooling'
  | 'electric_mobility'
  | 'private_vehicle';

export interface UserProfile {
  locationName?: string;
  ageGroup: AgeGroup;
  lifestyle: Lifestyle;
  activities: ActivityType[];
  concerns: ConcernType[];
  preferredTravel: TravelMethod;
  onboardingCompleted?: boolean;
}

export interface SavedLocation {
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface CityLocation {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  displayName: string;
}

export interface AirQualityCurrent {
  time: string;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  carbonMonoxide: number | null;
  nitrogenDioxide: number | null;
  sulphurDioxide: number | null;
  ozone: number | null;
}

export interface AirQualityHourlyPoint {
  time: string;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  nitrogenDioxide: number | null;
  sulphurDioxide: number | null;
  ozone: number | null;
}

export type AqiCategoryKey =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous'
  | 'unavailable';

export interface AirQualityPayload {
  location: {
    name: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  aqiStandard: 'US AQI';
  current: AirQualityCurrent;
  hourly: AirQualityHourlyPoint[];
  interpretation: {
    standard: 'US AQI';
    categoryKey: AqiCategoryKey;
    label: string;
    shortGuidance: string;
    dominantPollutant: string;
    trend: 'improving' | 'worsening' | 'stable' | 'unknown';
  };
  fetchedAt: string;
  source: string;
  isDemonstration: boolean;
  notice?: string;
}

export interface DailyPlanItem {
  id: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  title: string;
  action: string;
  why: string;
  indoorAlternative: string;
  category: 'outdoor' | 'indoor' | 'mobility' | 'protection';
}

export interface DecisionEngineOutput {
  aqiStandard: 'US AQI';
  riskLevel: AqiCategoryKey;
  categoryLabel: string;
  dominantPollutant: {
    name: string;
    value: number | null;
    unit: string;
    explanation: string;
  };
  bestOutdoorWindow: {
    available: boolean;
    windowLabel: string;
    averageUsAqi: number | null;
    note: string;
  };
  dailySummary: string;
  ventilationGuidance: {
    shouldOpenWindows: boolean;
    headline: string;
    detail: string;
  };
  mobilityGuidance: {
    headline: string;
    recommendation: string;
    preferredTravelNote: string;
  };
  dailyPlan: DailyPlanItem[];
  disclaimer: string;
}

export interface AssistantActionItem {
  action: string;
  reason: string;
}

export interface AssistantStructuredResponse {
  situationSummary: string;
  pollutionAnalysis: string;
  recommendedActions: AssistantActionItem[];
  indoorProtection: string[];
  outdoorActivityGuidance: string;
  sustainableAlternatives: string[];
  environmentalImpactExplanation: string;
  disclaimer: string;
  source: 'gemini' | 'rule-based-fallback';
  modelUsed?: string;
  fallbackReason?: string;
  generatedAt: string;
}

export interface ImpactLogEntry {
  id: string;
  date: string;
  type: 'habit' | 'public_transport' | 'carpool' | 'active_travel';
  label: string;
  distanceKm?: number;
  estimatedCo2AvoidedKg: number | null;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}
