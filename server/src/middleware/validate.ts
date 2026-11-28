import { z } from 'zod';

/** Strip ASCII control chars and normalize whitespace so untrusted text stays safe. */
export function sanitizeText(input: string, maxLength = 600): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

const finiteNonNegativeMetric = (max = 100_000) =>
  z.number().finite().min(0).max(max).nullable().optional();

const finiteUsAqi = z.number().finite().min(0).max(5000).nullable().optional();

export const citySearchQuerySchema = z.object({
  q: z
    .string()
    .transform((val) => sanitizeText(val, 80))
    .pipe(
      z
        .string()
        .min(2, 'City search query must be at least 2 characters.')
        .max(80, 'City search query is too long.'),
    ),
});

export const airQualityQuerySchema = z.object({
  lat: z.coerce
    .number()
    .finite('Latitude must be a valid finite number.')
    .min(-90, 'Latitude must be between -90 and 90.')
    .max(90, 'Latitude must be between -90 and 90.'),
  lon: z.coerce
    .number()
    .finite('Longitude must be a valid finite number.')
    .min(-180, 'Longitude must be between -180 and 180.')
    .max(180, 'Longitude must be between -180 and 180.'),
  name: z
    .string()
    .transform((val) => sanitizeText(val, 120))
    .optional(),
  demo: z.enum(['true', 'false']).optional(),
});

export const demoAirQualityQuerySchema = z.object({
  name: z
    .string()
    .transform((val) => sanitizeText(val, 120))
    .pipe(z.string().min(1))
    .optional(),
});

const userProfileSchema = z
  .object({
    locationName: z
      .string()
      .transform((val) => sanitizeText(val, 120))
      .optional(),
    ageGroup: z.enum(['child', 'adult', 'senior']).optional(),
    lifestyle: z
      .enum(['student', 'working_professional', 'outdoor_worker', 'homemaker'])
      .optional(),
    activities: z
      .array(
        z.enum(['outdoor_exercise', 'walking', 'cycling', 'commuting', 'indoor_work']),
      )
      .max(10)
      .optional(),
    concerns: z
      .array(
        z.enum([
          'outdoor_pollution',
          'indoor_pollution',
          'family_protection',
          'sustainable_lifestyle',
        ]),
      )
      .max(10)
      .optional(),
    preferredTravel: z
      .enum([
        'public_transport',
        'walking',
        'cycling',
        'carpooling',
        'electric_mobility',
        'private_vehicle',
      ])
      .optional(),
    onboardingCompleted: z.boolean().optional(),
  })
  .optional()
  .nullable();

const airQualityCurrentSchema = z
  .object({
    time: z.string().max(64).optional(),
    usAqi: finiteUsAqi,
    pm25: finiteNonNegativeMetric(),
    pm10: finiteNonNegativeMetric(),
    carbonMonoxide: finiteNonNegativeMetric(1_000_000),
    nitrogenDioxide: finiteNonNegativeMetric(),
    sulphurDioxide: finiteNonNegativeMetric(),
    ozone: finiteNonNegativeMetric(),
  })
  .optional()
  .nullable();

const hourlyPointSchema = z.object({
  time: z.string().max(64),
  usAqi: finiteUsAqi,
  pm25: finiteNonNegativeMetric(),
  pm10: finiteNonNegativeMetric(),
  nitrogenDioxide: finiteNonNegativeMetric(),
  sulphurDioxide: finiteNonNegativeMetric(),
  ozone: finiteNonNegativeMetric(),
});

const airQualityPayloadSchema = z
  .object({
    location: z
      .object({
        name: z.string().transform((val) => sanitizeText(val, 120)),
        latitude: z.number().finite().min(-90).max(90),
        longitude: z.number().finite().min(-180).max(180),
        timezone: z.string().max(64),
      })
      .optional(),
    current: airQualityCurrentSchema,
    hourly: z.array(hourlyPointSchema).max(48).optional(),
    isDemonstration: z.boolean().optional(),
  })
  .optional()
  .nullable();

export const decisionRequestSchema = z.object({
  airQuality: airQualityPayloadSchema,
  userProfile: userProfileSchema,
});

export const assistantRequestSchema = z.object({
  question: z
    .string()
    .transform((val) => sanitizeText(val, 600))
    .pipe(
      z
        .string()
        .min(3, 'Please enter a question (at least 3 characters).')
        .max(600, 'Question must be 600 characters or fewer.'),
    ),
  location: z
    .string()
    .transform((val) => sanitizeText(val, 120))
    .pipe(z.string().min(1))
    .default('Kolkata, West Bengal'),
  airQuality: airQualityPayloadSchema,
  userProfile: userProfileSchema,
  forecast: z.array(hourlyPointSchema).max(48).optional().nullable(),
});

export const geminiStructuredOutputSchema = z.object({
  situationSummary: z.string().min(1),
  pollutionAnalysis: z.string().min(1),
  recommendedActions: z
    .array(
      z.object({
        action: z.string().min(1),
        reason: z.string().min(1),
      }),
    )
    .min(1),
  indoorProtection: z.array(z.string().min(1)).min(1),
  outdoorActivityGuidance: z.string().min(1),
  sustainableAlternatives: z.array(z.string().min(1)).min(1),
  environmentalImpactExplanation: z.string().min(1),
});
