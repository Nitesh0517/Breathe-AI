import type { AqiCategoryKey } from '@/types';

export interface AqiVisualMeta {
  key: AqiCategoryKey;
  label: string;
  shortLabel: string;
  badgeClass: string;
  textClass: string;
  ringColor: string;
  ringEndColor: string;
  barColor: string;
  heroGradientClass: string;
  description: string;
  isCriticalAlert: boolean;
}

export const US_AQI_SCALE_BANDS = [
  { label: 'Good', range: '0–50', colorClass: 'bg-emerald-600' },
  { label: 'Moderate', range: '51–100', colorClass: 'bg-amber-500' },
  { label: 'Sensitive', range: '101–150', colorClass: 'bg-orange-500' },
  { label: 'Unhealthy', range: '151–200', colorClass: 'bg-red-600' },
  { label: 'Very Unhealthy', range: '201–300', colorClass: 'bg-purple-600' },
  { label: 'Hazardous', range: '301–500', colorClass: 'bg-rose-900' },
] as const;

export function getUsAqiVisualMeta(usAqi: number | null | undefined): AqiVisualMeta {
  if (typeof usAqi !== 'number' || !Number.isFinite(usAqi) || usAqi < 0) {
    return {
      key: 'unavailable',
      label: 'Unavailable',
      shortLabel: 'Unavailable',
      badgeClass:
        'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
      textClass: 'text-slate-700 dark:text-slate-300',
      ringColor: '#64748B',
      ringEndColor: '#94A3B8',
      barColor: '#64748B',
      heroGradientClass:
        'from-slate-50 via-sky-50/70 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border-slate-200 dark:border-slate-800',
      description: 'Live US AQI reading is currently unavailable.',
      isCriticalAlert: false,
    };
  }

  if (usAqi <= 50) {
    return {
      key: 'good',
      label: 'Good (US AQI 0–50)',
      shortLabel: 'Good',
      badgeClass:
        'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700',
      textClass: 'text-emerald-800 dark:text-emerald-400',
      ringColor: '#059669',
      ringEndColor: '#10B981',
      barColor: '#059669',
      heroGradientClass:
        'from-emerald-50 via-sky-50/70 to-white dark:from-emerald-950/50 dark:via-sky-950/30 dark:to-slate-900 border-emerald-200/80 dark:border-emerald-800/70',
      description: 'Clean air for outdoor exercise and brief natural ventilation.',
      isCriticalAlert: false,
    };
  }

  if (usAqi <= 100) {
    return {
      key: 'moderate',
      label: 'Moderate (US AQI 51–100)',
      shortLabel: 'Moderate',
      badgeClass:
        'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700',
      textClass: 'text-amber-800 dark:text-amber-400',
      ringColor: '#D97706',
      ringEndColor: '#EAB308',
      barColor: '#D97706',
      heroGradientClass:
        'from-amber-50/70 via-sky-50/60 to-white dark:from-amber-950/30 dark:via-sky-950/25 dark:to-slate-900 border-amber-200/80 dark:border-amber-800/70',
      description: 'Acceptable air quality; unusually sensitive individuals should pace prolonged exertion.',
      isCriticalAlert: false,
    };
  }

  if (usAqi <= 150) {
    return {
      key: 'sensitive',
      label: 'Unhealthy for Sensitive Groups (US AQI 101–150)',
      shortLabel: 'Sensitive Groups',
      badgeClass:
        'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-700',
      textClass: 'text-orange-700 dark:text-orange-400',
      ringColor: '#D97706',
      ringEndColor: '#EA580C',
      barColor: '#EA580C',
      heroGradientClass:
        'from-amber-50 via-orange-50/70 to-white dark:from-amber-950/40 dark:via-orange-950/30 dark:to-slate-900 border-orange-200/80 dark:border-orange-800/70',
      description: 'Children, older adults, and sensitive groups should limit prolonged outdoor exertion.',
      isCriticalAlert: false,
    };
  }

  if (usAqi <= 200) {
    return {
      key: 'unhealthy',
      label: 'Unhealthy (US AQI 151–200)',
      shortLabel: 'Unhealthy',
      badgeClass:
        'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/70 dark:text-red-300 dark:border-red-700',
      textClass: 'text-red-700 dark:text-red-400',
      ringColor: '#EA580C',
      ringEndColor: '#DC2626',
      barColor: '#DC2626',
      heroGradientClass:
        'from-orange-50 via-red-50/70 to-white dark:from-orange-950/35 dark:via-red-950/35 dark:to-slate-900 border-red-200/80 dark:border-red-800/70',
      description: 'Everyone may experience discomfort; shift vigorous outdoor workouts indoors and keep windows closed.',
      isCriticalAlert: true,
    };
  }

  if (usAqi <= 300) {
    return {
      key: 'very_unhealthy',
      label: 'Very Unhealthy (US AQI 201–300)',
      shortLabel: 'Very Unhealthy',
      badgeClass:
        'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700',
      textClass: 'text-purple-800 dark:text-purple-300',
      ringColor: '#DC2626',
      ringEndColor: '#7C3AED',
      barColor: '#7C3AED',
      heroGradientClass:
        'from-red-50 via-purple-50/70 to-white dark:from-red-950/40 dark:via-purple-950/35 dark:to-slate-900 border-purple-200/80 dark:border-purple-800/70',
      description: 'High smog alert: avoid prolonged outdoor exposure and run indoor air filtration.',
      isCriticalAlert: true,
    };
  }

  return {
    key: 'hazardous',
    label: 'Hazardous (US AQI 301–500)',
    shortLabel: 'Hazardous',
    badgeClass: 'bg-rose-950 text-rose-100 border-rose-800',
    textClass: 'text-rose-900 dark:text-rose-300',
    ringColor: '#991B1B',
    ringEndColor: '#6D28D9',
    barColor: '#991B1B',
    heroGradientClass:
      'from-rose-100 via-purple-50 to-white dark:from-rose-950/50 dark:via-purple-950/40 dark:to-slate-900 border-rose-300 dark:border-rose-800',
    description: 'Severe pollution event: stay indoors as much as practical and seal unfiltered drafts.',
    isCriticalAlert: true,
  };
}
