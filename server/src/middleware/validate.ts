import { z } from 'zod';

export const citySearchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, 'City search query must be at least 2 characters.')
    .max(80, 'City search query is too long.'),
});

export const airQualityQuerySchema = z.object({
  lat: z.coerce
    .number()
    .min(-90, 'Latitude must be between -90 and 90.')
    .max(90, 'Latitude must be between -90 and 90.'),
  lon: z.coerce
    .number()
    .min(-180, 'Longitude must be between -180 and 180.')
    .max(180, 'Longitude must be between -180 and 180.'),
  name: z.string().trim().max(120).optional(),
  demo: z.enum(['true', 'false']).optional(),
});

const userProfileSchema = z
  .object({
    locationName: z.string().max(120).optional(),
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
  })
  .optional()
  .nullable();

const airQualityCurrentSchema = z
  .object({
    time: z.string().max(64).optional(),
    usAqi: z.number().nullable().optional(),
    pm25: z.number().nullable().optional(),
    pm10: z.number().nullable().optional(),
    carbonMonoxide: z.number().nullable().optional(),
    nitrogenDioxide: z.number().nullable().optional(),
    sulphurDioxide: z.number().nullable().optional(),
    ozone: z.number().nullable().optional(),
  })
  .optional()
  .nullable();

const hourlyPointSchema = z.object({
  time: z.string().max(64),
  usAqi: z.number().nullable().optional(),
  pm25: z.number().nullable().optional(),
  pm10: z.number().nullable().optional(),
  nitrogenDioxide: z.number().nullable().optional(),
  sulphurDioxide: z.number().nullable().optional(),
  ozone: z.number().nullable().optional(),
});

export const decisionRequestSchema = z.object({
  airQuality: z
    .object({
      location: z
        .object({
          name: z.string().max(120),
          latitude: z.number(),
          longitude: z.number(),
          timezone: z.string().max(64),
        })
        .optional(),
      current: airQualityCurrentSchema,
      hourly: z.array(hourlyPointSchema).max(48).optional(),
      isDemonstration: z.boolean().optional(),
    })
    .optional()
    .nullable(),
  userProfile: userProfileSchema,
});

export const assistantRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, 'Please enter a question (at least 3 characters).')
    .max(600, 'Question must be 600 characters or fewer.'),
  location: z.string().trim().min(1).max(120).default('Kolkata, West Bengal'),
  airQuality: z
    .object({
      location: z
        .object({
          name: z.string().max(120),
          latitude: z.number(),
          longitude: z.number(),
          timezone: z.string().max(64),
        })
        .optional(),
      current: airQualityCurrentSchema,
      hourly: z.array(hourlyPointSchema).max(48).optional(),
      isDemonstration: z.boolean().optional(),
    })
    .optional()
    .nullable(),
  userProfile: userProfileSchema,
  forecast: z.array(hourlyPointSchema).max(48).optional().nullable(),
});
