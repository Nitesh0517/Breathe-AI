import { useMemo } from 'react';
import { Car, CloudFog, Droplets, Flame, Sun, Zap, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatPollutantValue } from '@/lib/utils';
import type { AirQualityCurrent } from '@/types';

interface PollutantStatus {
  label: string;
  badgeClass: string;
}

function getPollutantStatus(
  value: number | null | undefined,
  elevatedThreshold: number,
): PollutantStatus {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return {
      label: 'No Reading',
      badgeClass:
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };
  }
  if (value >= elevatedThreshold * 2) {
    return {
      label: 'High',
      badgeClass:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300',
    };
  }
  if (value >= elevatedThreshold) {
    return {
      label: 'Elevated',
      badgeClass:
        'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
    };
  }
  return {
    label: 'Within Range',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  };
}

interface PollutantSpec {
  key: keyof Pick<
    AirQualityCurrent,
    'pm25' | 'pm10' | 'carbonMonoxide' | 'nitrogenDioxide' | 'sulphurDioxide' | 'ozone'
  >;
  label: string;
  sub: string;
  threshold: number;
  icon: LucideIcon;
  cardTint: string;
  iconTint: string;
}

const POLLUTANT_SPECS: PollutantSpec[] = [
  {
    key: 'pm25',
    label: 'PM2.5',
    sub: 'Fine particles (≤2.5 µm)',
    threshold: 35,
    icon: Droplets,
    cardTint:
      'border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card',
    iconTint: 'bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300',
  },
  {
    key: 'pm10',
    label: 'PM10',
    sub: 'Coarse dust & smoke (≤10 µm)',
    threshold: 50,
    icon: CloudFog,
    cardTint:
      'border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white dark:border-amber-900/60 dark:from-amber-950/30 dark:to-card',
    iconTint: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300',
  },
  {
    key: 'carbonMonoxide',
    label: 'CO',
    sub: 'Carbon monoxide',
    threshold: 4000,
    icon: Flame,
    cardTint:
      'border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white dark:border-orange-900/60 dark:from-orange-950/30 dark:to-card',
    iconTint: 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300',
  },
  {
    key: 'nitrogenDioxide',
    label: 'NO₂',
    sub: 'Nitrogen dioxide',
    threshold: 40,
    icon: Car,
    cardTint:
      'border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card',
    iconTint: 'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300',
  },
  {
    key: 'sulphurDioxide',
    label: 'SO₂',
    sub: 'Sulfur dioxide',
    threshold: 40,
    icon: Zap,
    cardTint:
      'border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-white dark:border-indigo-900/60 dark:from-indigo-950/30 dark:to-card',
    iconTint: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300',
  },
  {
    key: 'ozone',
    label: 'Ozone (O₃)',
    sub: 'Ground-level ozone',
    threshold: 100,
    icon: Sun,
    cardTint:
      'border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white dark:border-emerald-900/60 dark:from-emerald-950/30 dark:to-card',
    iconTint: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
];

export function PollutantGrid({ current }: { current?: AirQualityCurrent | null }) {
  const pollutantCards = useMemo(
    () =>
      POLLUTANT_SPECS.map((spec) => {
        const rawValue = current?.[spec.key];
        return {
          ...spec,
          value: formatPollutantValue(rawValue),
          status: getPollutantStatus(rawValue, spec.threshold),
        };
      }),
    [current],
  );

  return (
    <section aria-labelledby="pollutant-concentrations-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="pollutant-concentrations-heading" className="text-lg font-bold">
          Pollutant Concentrations
        </h2>
        <span className="text-xs text-muted-foreground">
          Units in µg/m³ · Text status badges accompany all color cues
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pollutantCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className={item.cardTint}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconTint}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold">{item.label}</p>
                      <Badge className={`px-1.5 py-0 text-[10px] ${item.status.badgeClass}`}>
                        {item.status.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.sub}</p>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap font-display text-lg font-extrabold text-foreground">
                  {item.value}
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
