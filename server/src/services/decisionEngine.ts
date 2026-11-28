import type {
  AirQualityHourlyPoint,
  AirQualityPayload,
  AssistantStructuredResponse,
  DailyPlanItem,
  DecisionEngineOutput,
  UserProfile,
} from '../types/index.js';
import {
  classifyUsAqi,
  computeHourlyTrend,
  identifyDominantPollutant,
  type AqiCategoryMeta,
} from '../utils/aqi.js';

const DEFAULT_PROFILE: UserProfile = {
  ageGroup: 'adult',
  lifestyle: 'working_professional',
  activities: ['walking', 'commuting'],
  concerns: ['outdoor_pollution', 'family_protection'],
  preferredTravel: 'public_transport',
};

const EDUCATIONAL_DISCLAIMER =
  'BreatheWise AI provides educational environmental guidance based on US AQI standards and available air quality data. It does not provide medical diagnoses or replace clinical advice.';

export function normalizeProfile(input?: Partial<UserProfile> | null): UserProfile {
  return {
    locationName: input?.locationName,
    ageGroup: input?.ageGroup ?? DEFAULT_PROFILE.ageGroup,
    lifestyle: input?.lifestyle ?? DEFAULT_PROFILE.lifestyle,
    activities:
      Array.isArray(input?.activities) && input.activities.length > 0
        ? input.activities
        : DEFAULT_PROFILE.activities,
    concerns:
      Array.isArray(input?.concerns) && input.concerns.length > 0
        ? input.concerns
        : DEFAULT_PROFILE.concerns,
    preferredTravel: input?.preferredTravel ?? DEFAULT_PROFILE.preferredTravel,
  };
}

function formatHourLabel(isoTime: string, timeZone?: string): string {
  const date = new Date(isoTime);
  if (Number.isNaN(date.getTime())) {
    return isoTime;
  }
  const baseOptions: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  };
  if (timeZone && timeZone !== 'auto') {
    try {
      return date.toLocaleTimeString('en-US', { ...baseOptions, timeZone });
    } catch {
      // Fall back to default runtime locale formatting if timezone identifier is unrecognized
    }
  }
  return date.toLocaleTimeString('en-US', baseOptions);
}

export function findBestOutdoorWindow(
  hourly: AirQualityHourlyPoint[],
  timeZone?: string,
): DecisionEngineOutput['bestOutdoorWindow'] {
  const valid = hourly
    .slice(0, 18)
    .filter(
      (pt): pt is AirQualityHourlyPoint & { usAqi: number } =>
        typeof pt.usAqi === 'number' && Number.isFinite(pt.usAqi),
    );

  if (valid.length < 2) {
    return {
      available: false,
      windowLabel: 'Forecast unavailable',
      averageUsAqi: null,
      note: 'Hourly forecast data is insufficient to identify a lower-pollution window. Check updated conditions before going outdoors.',
    };
  }

  let bestStart = 0;
  let bestAvg = Infinity;

  for (let i = 0; i < valid.length - 1; i++) {
    const avg = (valid[i].usAqi + valid[i + 1].usAqi) / 2;
    if (avg < bestAvg) {
      bestAvg = avg;
      bestStart = i;
    }
  }

  const startLabel = formatHourLabel(valid[bestStart].time, timeZone);
  const endLabel = formatHourLabel(valid[bestStart + 1].time, timeZone);
  const roundedAvg = Math.round(bestAvg);
  const windowCat = classifyUsAqi(roundedAvg);

  const note =
    roundedAvg > 150
      ? `Even during the lowest-pollution window, projected US AQI stays ~${roundedAvg} (${windowCat.label}). Avoid strenuous outdoor exercise, keep essential trips brief, and re-check live readings.`
      : roundedAvg > 100
        ? `Projected US AQI averages ~${roundedAvg} (${windowCat.label}) during this window. Favor light activity over strenuous workouts and re-check live readings before heading out.`
        : `Projected US AQI averages ~${roundedAvg} (${windowCat.label}) during this window. Conditions can shift quickly, so re-check live readings before heading out.`;

  return {
    available: true,
    windowLabel: `${startLabel} – ${endLabel}`,
    averageUsAqi: roundedAvg,
    note,
  };
}

function buildVentilationGuidance(
  usAqi: number | null,
  category: AqiCategoryMeta,
  dominantName: string,
): DecisionEngineOutput['ventilationGuidance'] {
  if (usAqi === null || !Number.isFinite(usAqi)) {
    return {
      shouldOpenWindows: false,
      headline: 'Ventilation status requires live readings',
      detail:
        'Because current outdoor US AQI is unavailable, prioritize clean indoor exhaust during cooking and avoid opening street-facing windows during peak traffic.',
    };
  }

  // Open briefly only when outdoor US AQI <= 85 so indoor fumes dilute without pulling heavy smog indoors
  if (usAqi <= 85) {
    return {
      shouldOpenWindows: true,
      headline: 'Cross-ventilate briefly while outdoor air is manageable',
      detail: `With US AQI at ${usAqi} (${category.label}), short cross-ventilation away from rush-hour traffic helps dilute indoor cooking fumes and CO₂.`,
    };
  }

  return {
    shouldOpenWindows: false,
    headline: 'Keep street-facing windows closed during elevated pollution',
    detail: `Current US AQI is ${usAqi} (${category.label}) with ${dominantName} as the leading driver. Keep exterior windows closed, run kitchen exhaust while cooking, and filter indoor air if available.`,
  };
}

function buildMobilityGuidance(params: {
  profile: UserProfile;
  usAqi: number | null;
  category: AqiCategoryMeta;
  isElevated: boolean;
  isSevere: boolean;
  bestWindow: DecisionEngineOutput['bestOutdoorWindow'];
}): DecisionEngineOutput['mobilityGuidance'] {
  const { profile, usAqi, category, isElevated, isSevere, bestWindow } = params;

  if (profile.preferredTravel === 'cycling' || profile.preferredTravel === 'walking') {
    if (isSevere) {
      return {
        headline: 'Pause high-exertion cycling or long roadside walks',
        recommendation: `At US AQI ${usAqi} (${category.label}), heavy breathing during ${profile.preferredTravel} increases particle intake near traffic. Switch temporarily to enclosed public transit or carpooling.`,
        preferredTravelNote:
          'If travel is essential, pick quieter residential backstreets away from diesel traffic and wear a well-fitted N95/FFP2 respirator.',
      };
    }
    if (isElevated) {
      return {
        headline: 'Choose low-traffic routes or transit for longer trips',
        recommendation: `US AQI is ${usAqi} (${category.label}). Keep ${profile.preferredTravel} trips shorter, avoid main arterial roads, or use electric/public transit during peak hours.`,
        preferredTravelNote: bestWindow.available
          ? `Target the ${bestWindow.windowLabel} window when projected US AQI dips near ${bestWindow.averageUsAqi}.`
          : 'Prefer calmer mid-afternoon hours when thermal mixing reduces ground-level smog.',
      };
    }
    return {
      headline: `Great conditions for ${profile.preferredTravel}`,
      recommendation:
        usAqi !== null
          ? `With US AQI at ${usAqi} (${category.label}), zero-emission ${profile.preferredTravel} cuts both personal transport emissions and neighborhood NO₂.`
          : `Zero-emission ${profile.preferredTravel} is ideal when local visibility and traffic conditions permit.`,
      preferredTravelNote:
        'Stick to tree-lined or low-traffic lanes to further minimize roadside exhaust.',
    };
  }

  if (profile.preferredTravel === 'private_vehicle') {
    return {
      headline: 'Shift solo car trips to transit or carpooling',
      recommendation:
        'Cold-start private vehicle trips emit concentrated NO₂ and fine particulates in urban neighborhoods. Consolidating errands or carpooling cuts per-trip emissions.',
      preferredTravelNote:
        'If driving is unavoidable, use cabin air recirculation in heavy congestion to limit exhaust entering the cabin.',
    };
  }

  return {
    headline: 'Keep using low-emission shared or electric mobility',
    recommendation:
      'Using public transport, electric vehicles, or carpooling reduces urban PM2.5 and NO₂ buildup while shielding riders from direct roadside plumes.',
    preferredTravelNote: isElevated
      ? 'Prefer enclosed metro/bus cabins over open-air roadside waiting during peak smog hours.'
      : 'Combine transit with short walks along low-traffic streets.',
  };
}

function buildDailySummary(params: {
  locationName: string;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  category: AqiCategoryMeta;
  trend: 'improving' | 'worsening' | 'stable' | 'unknown';
  profile: UserProfile;
  isSensitiveGroup: boolean;
  prefersActiveOutdoor: boolean;
  isElevated: boolean;
}): string {
  const {
    locationName,
    usAqi,
    pm25,
    pm10,
    category,
    trend,
    profile,
    isSensitiveGroup,
    prefersActiveOutdoor,
    isElevated,
  } = params;

  const aqiPhrase =
    usAqi !== null
      ? `US AQI in ${locationName} is ${usAqi} (${category.label})${pm25 !== null ? ` with PM2.5 at ${pm25} µg/m³` : ''}${pm10 !== null ? ` and PM10 at ${pm10} µg/m³` : ''}.`
      : `Live air quality data for ${locationName} is currently unavailable.`;

  const trendPhrase =
    trend === 'improving'
      ? 'Hourly projections show gradual dispersion over the next several hours.'
      : trend === 'worsening'
        ? 'Hourly projections suggest pollution may build up later, so handle essential errands earlier.'
        : trend === 'stable'
          ? 'Hourly levels are expected to remain fairly steady across the near-term forecast.'
          : 'Monitor live updates as forecast trend data is limited.';

  const personaPhrase = isSensitiveGroup
    ? `Because your profile is set for a ${profile.ageGroup}, extra caution around prolonged outdoor exposure is prioritized.`
    : prefersActiveOutdoor && isElevated
      ? 'Since you enjoy outdoor exercise or cycling, shifting vigorous activity indoors or to the cleanest forecast window helps lower exposure.'
      : 'Your routine balances practical indoor protection with low-emission daily choices.';

  return `${aqiPhrase} ${trendPhrase} ${personaPhrase}`;
}

function buildDailyPlan(params: {
  usAqi: number | null;
  pm25: number | null;
  category: AqiCategoryMeta;
  dominantName: string;
  profile: UserProfile;
  bestWindow: DecisionEngineOutput['bestOutdoorWindow'];
  isElevated: boolean;
  isSevere: boolean;
  isSensitiveGroup: boolean;
  prefersActiveOutdoor: boolean;
}): DailyPlanItem[] {
  const {
    usAqi,
    pm25,
    category,
    dominantName,
    profile,
    bestWindow,
    isElevated,
    isSevere,
    isSensitiveGroup,
    prefersActiveOutdoor,
  } = params;

  const morningItem: DailyPlanItem =
    isSevere || (isElevated && isSensitiveGroup)
      ? {
          id: 'morning-routine',
          timeOfDay: 'morning',
          title: 'Indoor Morning Movement & Smog Check',
          action:
            'Keep morning workouts indoors (yoga, mobility, or stationary warm-ups) and check live US AQI before opening windows.',
          why: `Morning temperature inversions often trap ${dominantName} near ground level (current US AQI: ${usAqi ?? 'N/A'}). Avoiding intense outdoor breathing protects airways when smog concentrates.`,
          indoorAlternative: '20-minute indoor strength or stretching session away from kitchen smoke.',
          category: 'indoor',
        }
      : {
          id: 'morning-routine',
          timeOfDay: 'morning',
          title: 'Pre-Activity Air Quality Check & Light Start',
          action: isElevated
            ? 'Skip intense outdoor runs; opt for lighter, shorter walks away from busy roads and check live US AQI first.'
            : prefersActiveOutdoor
              ? 'Verify live US AQI before heading out; keep morning walks or jogs on low-traffic residential paths.'
              : 'Review the morning US AQI forecast before planning outdoor errands or school commutes.',
          why: `Even on ${category.label.toLowerCase()} days (US AQI: ${usAqi ?? 'N/A'}), early-morning traffic spikes NO₂ and PM2.5 along main roads.`,
          indoorAlternative: 'Indoor stretching or indoor track workout if roadside haze is visible.',
          category: 'outdoor',
        };

  const afternoonItem: DailyPlanItem = {
    id: 'afternoon-routine',
    timeOfDay: 'afternoon',
    title:
      profile.preferredTravel === 'private_vehicle'
        ? 'Low-Emission Commute & Errand Batching'
        : 'Smart Midday Mobility & Window Check',
    action: bestWindow.available
      ? `Schedule essential outdoor errands near ${bestWindow.windowLabel} and choose public transit, carpooling, or low-traffic routes.`
      : 'Combine afternoon errands into one trip and prioritize public transport or carpooling over solo driving.',
    why: bestWindow.available
      ? `Forecast indicates ${bestWindow.windowLabel} offers the lowest projected US AQI (~${bestWindow.averageUsAqi}), while shared/public transit lowers urban tailpipe emissions.`
      : 'Batching trips and choosing shared transit directly reduces vehicle cold starts, NO₂, and particulate buildup.',
    indoorAlternative: 'Use digital errands or indoor break areas if midday dust or ozone climbs.',
    category: 'mobility',
  };

  const eveningItem: DailyPlanItem = isElevated
    ? {
        id: 'evening-routine',
        timeOfDay: 'evening',
        title: 'Evening Indoor Seal & Clean Cooking Routine',
        action:
          'Limit unnecessary evening outdoor exposure, keep windows closed against winter smog, run kitchen exhaust while cooking, and avoid incense/candles.',
        why: `Cooling evening air frequently traps smoke and traffic emissions near the surface (US AQI: ${usAqi ?? 'N/A'}, PM2.5: ${pm25 ?? 'N/A'} µg/m³). Removing indoor smoke sources keeps home air cleaner.`,
        indoorAlternative: 'Host family games, reading, or light indoor chores with damp-cloth dusting.',
        category: 'protection',
      }
    : {
        id: 'evening-routine',
        timeOfDay: 'evening',
        title: 'Clean Evening Wind-Down & Low-Waste Habits',
        action:
          'Damp-wipe entry surfaces to remove settled road dust, vent kitchen steam while cooking, and prep tomorrow’s public transit or carpool plan.',
        why: 'Preventing indoor dust resuspension and avoiding indoor combustion (incense, smoking) keeps overnight indoor PM2.5 low.',
        indoorAlternative: 'Relax indoors with clean electric cooking and zero-smoke indoor lighting.',
        category: 'indoor',
      };

  return [morningItem, afternoonItem, eveningItem];
}

export function runDecisionEngine(
  airQuality?: Partial<AirQualityPayload> | null,
  rawProfile?: Partial<UserProfile> | null,
): DecisionEngineOutput {
  const profile = normalizeProfile(rawProfile);
  const current = airQuality?.current;
  const hourly = Array.isArray(airQuality?.hourly) ? airQuality.hourly : [];
  const usAqi = typeof current?.usAqi === 'number' && Number.isFinite(current.usAqi) ? current.usAqi : null;
  const pm25 = typeof current?.pm25 === 'number' && Number.isFinite(current.pm25) ? current.pm25 : null;
  const pm10 = typeof current?.pm10 === 'number' && Number.isFinite(current.pm10) ? current.pm10 : null;
  const locationName = airQuality?.location?.name || profile.locationName || 'your selected area';

  const category = classifyUsAqi(usAqi);
  const dominant = identifyDominantPollutant(current ?? {});
  const trend = computeHourlyTrend(hourly, usAqi);
  const bestWindow = findBestOutdoorWindow(hourly, airQuality?.location?.timezone);

  const isElevated = usAqi !== null && usAqi > 100;
  const isSevere = usAqi !== null && usAqi > 150;
  const isSensitiveGroup = profile.ageGroup === 'child' || profile.ageGroup === 'senior';
  const prefersActiveOutdoor =
    profile.activities.includes('outdoor_exercise') || profile.activities.includes('cycling');

  const ventilationGuidance = buildVentilationGuidance(usAqi, category, dominant.name);
  const mobilityGuidance = buildMobilityGuidance({
    profile,
    usAqi,
    category,
    isElevated,
    isSevere,
    bestWindow,
  });
  const dailySummary = buildDailySummary({
    locationName,
    usAqi,
    pm25,
    pm10,
    category,
    trend,
    profile,
    isSensitiveGroup,
    prefersActiveOutdoor,
    isElevated,
  });
  const dailyPlan = buildDailyPlan({
    usAqi,
    pm25,
    category,
    dominantName: dominant.name,
    profile,
    bestWindow,
    isElevated,
    isSevere,
    isSensitiveGroup,
    prefersActiveOutdoor,
  });

  return {
    aqiStandard: 'US AQI',
    riskLevel: category.key,
    categoryLabel: category.label,
    dominantPollutant: dominant,
    bestOutdoorWindow: bestWindow,
    dailySummary,
    ventilationGuidance,
    mobilityGuidance,
    dailyPlan,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  };
}

export function buildRuleBasedAssistantResponse(params: {
  question: string;
  location: string;
  airQuality?: Partial<AirQualityPayload> | null;
  userProfile?: Partial<UserProfile> | null;
  fallbackReason?: string;
}): AssistantStructuredResponse {
  const decision = runDecisionEngine(params.airQuality, params.userProfile);
  const current = params.airQuality?.current;
  const usAqi = current?.usAqi;
  const pm25 = current?.pm25;
  const pm10 = current?.pm10;
  const no2 = current?.nitrogenDioxide;
  const o3 = current?.ozone;
  const qLower = params.question.toLowerCase();

  const hasLiveReading = typeof usAqi === 'number' && Number.isFinite(usAqi);
  const situationSummary = hasLiveReading
    ? `In ${params.location}, the current US AQI is ${usAqi} (${decision.categoryLabel}), with ${decision.dominantPollutant.name} as the leading pollutant.${params.airQuality?.isDemonstration ? ' (Shown using clearly marked demonstration snapshot data.)' : ''}`
    : `Live air quality readings for ${params.location} are currently unavailable, so below is general, conservative educational guidance for urban pollution conditions.`;

  const readingParts: string[] = [];
  if (typeof pm25 === 'number' && Number.isFinite(pm25)) readingParts.push(`PM2.5 is ${pm25} µg/m³`);
  if (typeof pm10 === 'number' && Number.isFinite(pm10)) readingParts.push(`PM10 is ${pm10} µg/m³`);
  if (typeof no2 === 'number' && Number.isFinite(no2)) readingParts.push(`NO₂ is ${no2} µg/m³`);
  if (typeof o3 === 'number' && Number.isFinite(o3)) readingParts.push(`O₃ is ${o3} µg/m³`);

  const pollutionAnalysis =
    readingParts.length > 0
      ? `Measured levels: ${readingParts.join(', ')}. ${decision.dominantPollutant.explanation}`
      : 'Specific pollutant concentrations are missing or unavailable right now. In urban winter smog events, fine particles (PM2.5) and traffic-related NO₂ typically drive exposure risk.';

  const recommendedActions = [
    {
      action: decision.dailyPlan[0].action,
      reason: decision.dailyPlan[0].why,
    },
    {
      action: decision.mobilityGuidance.headline,
      reason: decision.mobilityGuidance.recommendation,
    },
    {
      action: decision.ventilationGuidance.headline,
      reason: decision.ventilationGuidance.detail,
    },
  ];

  if (qLower.includes('pm2.5')) {
    recommendedActions.unshift({
      action: 'Focus on reducing fine particle (PM2.5) infiltration indoors and during travel',
      reason:
        'PM2.5 particles are ≤2.5 micrometers wide — about 30x thinner than a human hair — allowing them to bypass upper airway defenses and linger suspended indoors.',
    });
  }

  const indoorProtection = [
    decision.ventilationGuidance.detail,
    'Use kitchen range hoods or exhaust fans whenever frying, roasting, or boiling.',
    'Avoid indoor smoke sources such as incense sticks, scented candles, mosquito coils, or tobacco.',
    'Clean floors with a damp mop or HEPA vacuum rather than dry sweeping so settled dust is not stirred back into the air.',
    'If using an air purifier, run a true HEPA (H13/H14) unit sized to the room; note that ordinary houseplants do not meaningfully remove hazardous PM2.5.',
  ];

  const outdoorActivityGuidance = hasLiveReading
    ? usAqi > 150
      ? `Avoid strenuous outdoor exercise like jogging or fast cycling while US AQI is ${usAqi} (${decision.categoryLabel}). Move workouts indoors, and keep essential outdoor trips brief. ${decision.bestOutdoorWindow.note}`
      : usAqi > 100
        ? `At US AQI ${usAqi} (${decision.categoryLabel}), swap intense runs for lighter walks away from main roads, especially for children and seniors. ${decision.bestOutdoorWindow.note}`
        : `US AQI is ${usAqi} (${decision.categoryLabel}), which is supportive of outdoor activity. Prefer parks or low-traffic streets over busy intersections and re-check updates before long sessions.`
    : 'Without live readings, avoid heavy exertion beside busy roads or during visible haze, and verify local US AQI once connectivity is restored.';

  const sustainableAlternatives = [
    decision.mobilityGuidance.preferredTravelNote ||
      'Choose metro, buses, or carpooling instead of solo fuel-powered trips.',
    'Batch neighborhood errands into one combined trip to eliminate extra vehicle cold-starts.',
    'Use electric induction or well-vented cooking appliances and avoid burning garden or household waste.',
    'Support local clean-air habits such as turning off idling engines at traffic stops and school drop-offs.',
  ];

  const environmentalImpactExplanation =
    'Replacing solo motorized trips with public transit, walking, or carpooling reduces direct tailpipe NO₂ and fine particulate emissions while cutting greenhouse gases. Avoiding open burning and idling prevents localized pollution spikes that disproportionately affect children, commuters, and older adults.';

  return {
    situationSummary,
    pollutionAnalysis,
    recommendedActions,
    indoorProtection,
    outdoorActivityGuidance,
    sustainableAlternatives,
    environmentalImpactExplanation,
    disclaimer: decision.disclaimer,
    source: 'rule-based-fallback',
    fallbackReason: params.fallbackReason,
    generatedAt: new Date().toISOString(),
  };
}
