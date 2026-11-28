import { Bike, Bus, Car, Footprints, Users, Zap, type LucideIcon } from 'lucide-react';
import type { TravelMethod } from '@/types';

export const BASELINE_CAR_FACTOR_KG_PER_KM = 0.17;

export interface MobilityOptionMeta {
  id: TravelMethod;
  label: string;
  icon: LucideIcon;
  factorKgPerKm: number;
  cardTint: string;
  iconTint: string;
  exposureNote: string;
  emissionNote: string;
}

export const MOBILITY_OPTIONS: MobilityOptionMeta[] = [
  {
    id: 'walking',
    label: 'Walking',
    icon: Footprints,
    factorKgPerKm: 0,
    cardTint:
      'border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white dark:border-emerald-900/60 dark:from-emerald-950/25 dark:to-card',
    iconTint: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
    exposureNote: 'Best on quiet residential lanes; avoid heavy arterial roads when US AQI > 100.',
    emissionNote: 'Zero tailpipe emissions.',
  },
  {
    id: 'cycling',
    label: 'Cycling',
    icon: Bike,
    factorKgPerKm: 0,
    cardTint:
      'border-teal-200/80 bg-gradient-to-br from-teal-50/70 to-white dark:border-teal-900/60 dark:from-teal-950/25 dark:to-card',
    iconTint: 'bg-teal-100 text-teal-700 dark:bg-teal-950/80 dark:text-teal-300',
    exposureNote:
      'Higher breathing rate increases particle intake in heavy smog—pause vigorous rides if US AQI > 150.',
    emissionNote: 'Zero tailpipe emissions.',
  },
  {
    id: 'public_transport',
    label: 'Public transport',
    icon: Bus,
    factorKgPerKm: 0.055,
    cardTint:
      'border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/25 dark:to-card',
    iconTint: 'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300',
    exposureNote: 'Enclosed metro/AC buses shield riders better than open roadside waiting.',
    emissionNote: 'Approx. 0.055 kg CO₂e/pkm (blended urban bus/rail reference).',
  },
  {
    id: 'carpooling',
    label: 'Carpooling',
    icon: Users,
    factorKgPerKm: 0.085,
    cardTint:
      'border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/25 dark:to-card',
    iconTint: 'bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300',
    exposureNote: 'Use cabin recirculation in congestion to limit exhaust infiltration.',
    emissionNote: 'Approx. 0.085 kg CO₂e/pkm assuming 2+ occupants sharing a mid-size car.',
  },
  {
    id: 'electric_mobility',
    label: 'Electric mobility',
    icon: Zap,
    factorKgPerKm: 0.05,
    cardTint:
      'border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white dark:border-amber-900/60 dark:from-amber-950/25 dark:to-card',
    iconTint: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300',
    exposureNote: 'Zero tailpipe NO₂ on streets; still generates brake/tire dust.',
    emissionNote: 'Approx. 0.050 kg CO₂e/pkm (grid-electricity lifecycle varies by region).',
  },
  {
    id: 'private_vehicle',
    label: 'Conventional private vehicle',
    icon: Car,
    factorKgPerKm: BASELINE_CAR_FACTOR_KG_PER_KM,
    cardTint:
      'border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white dark:border-orange-900/60 dark:from-orange-950/25 dark:to-card',
    iconTint: 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300',
    exposureNote: 'Keep cabin filters clean and switch to recirculation in tunnel/peak traffic.',
    emissionNote: 'Approx. 0.170 kg CO₂e/km (average solo petrol/diesel passenger car reference).',
  },
];

export function getMobilityOption(mode: TravelMethod): MobilityOptionMeta {
  return MOBILITY_OPTIONS.find((m) => m.id === mode) ?? MOBILITY_OPTIONS[0];
}

export function calculateMobilityComparison(
  distanceKm: number,
  chosenMode: TravelMethod,
  baselineMode: TravelMethod = 'private_vehicle',
) {
  const chosen = getMobilityOption(chosenMode);
  const base = getMobilityOption(baselineMode);
  const chosenKg = Number((chosen.factorKgPerKm * distanceKm).toFixed(2));
  const baseKg = Number((base.factorKgPerKm * distanceKm).toFixed(2));
  const avoidedKg = Number(Math.max(0, baseKg - chosenKg).toFixed(2));
  return { chosen, base, chosenKg, baseKg, avoidedKg };
}
