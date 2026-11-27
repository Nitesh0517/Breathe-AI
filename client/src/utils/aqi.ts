import type { AqiCategoryKey } from '@/types';

export interface AqiVisualMeta {
  key: AqiCategoryKey;
  label: string;
  badgeClass: string;
  textClass: string;
  ringColor: string;
  barColor: string;
  description: string;
}

export function getUsAqiVisualMeta(usAqi: number | null | undefined): AqiVisualMeta {
  if (typeof usAqi !== 'number' || Number.isNaN(usAqi) || usAqi < 0) {
    return {
      key: 'unavailable',
      label: 'Unavailable',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      textClass: 'text-slate-600 dark:text-slate-400',
      ringColor: '#64748B',
      barColor: '#64748B',
      description: 'Live US AQI reading is currently unavailable.',
    };
  }

  if (usAqi <= 50) {
    return {
      key: 'good',
      label: 'Good (US AQI 0–50)',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      textClass: 'text-emerald-700 dark:text-emerald-400',
      ringColor: '#10B981',
      barColor: '#10B981',
      description: 'Clean air for outdoor exercise and natural ventilation.',
    };
  }

  if (usAqi <= 100) {
    return {
      key: 'moderate',
      label: 'Moderate (US AQI 51–100)',
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
      textClass: 'text-teal-700 dark:text-teal-400',
      ringColor: '#0F766E',
      barColor: '#0F766E',
      description: 'Acceptable air quality; sensitive groups should monitor prolonged exertion.',
    };
  }

  if (usAqi <= 150) {
    return {
      key: 'sensitive',
      label: 'Sensitive Groups (US AQI 101–150)',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      textClass: 'text-amber-700 dark:text-amber-400',
      ringColor: '#F59E0B',
      barColor: '#F59E0B',
      description: 'Limit prolonged outdoor exertion for children, seniors, and sensitive groups.',
    };
  }

  if (usAqi <= 200) {
    return {
      key: 'unhealthy',
      label: 'Unhealthy (US AQI 151–200)',
      badgeClass: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
      textClass: 'text-red-600 dark:text-red-400',
      ringColor: '#EF4444',
      barColor: '#EF4444',
      description: 'Shift vigorous outdoor workouts indoors and keep windows closed.',
    };
  }

  if (usAqi <= 300) {
    return {
      key: 'very_unhealthy',
      label: 'Very Unhealthy (US AQI 201–300)',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800',
      textClass: 'text-rose-700 dark:text-rose-400',
      ringColor: '#DC2626',
      barColor: '#DC2626',
      description: 'High smog alert: stay indoors when practical and filter indoor air.',
    };
  }

  return {
    key: 'hazardous',
    label: 'Hazardous (US AQI 301+)',
    badgeClass: 'bg-red-950 text-red-100 border-red-800',
    textClass: 'text-red-800 dark:text-red-300',
    ringColor: '#991B1B',
    barColor: '#991B1B',
    description: 'Severe pollution event: minimize all outdoor exposure.',
  };
}
