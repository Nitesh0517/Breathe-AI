import { useMemo, useState } from 'react';
import {
  Bike,
  Bus,
  Car,
  CheckCircle2,
  Footprints,
  Info,
  PlusCircle,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { TravelMethod } from '@/types';

interface MobilityOptionMeta {
  id: TravelMethod;
  label: string;
  icon: typeof Bus;
  factorKgPerKm: number;
  cardTint: string;
  iconTint: string;
  exposureNote: string;
  emissionNote: string;
}

const MOBILITY_OPTIONS: MobilityOptionMeta[] = [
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
    exposureNote: 'Higher breathing rate increases particle intake in heavy smog—pause vigorous rides if US AQI > 150.',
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
    iconTint: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
    exposureNote: 'Zero tailpipe NO₂ on streets; still generates brake/tire dust.',
    emissionNote: 'Approx. 0.050 kg CO₂e/pkm (grid-electricity lifecycle varies by region).',
  },
  {
    id: 'private_vehicle',
    label: 'Conventional private vehicle',
    icon: Car,
    factorKgPerKm: 0.17,
    cardTint:
      'border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white dark:border-orange-900/60 dark:from-orange-950/25 dark:to-card',
    iconTint: 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300',
    exposureNote: 'Keep cabin filters clean and switch to recirculation in tunnel/peak traffic.',
    emissionNote: 'Approx. 0.170 kg CO₂e/km (average solo petrol/diesel passenger car reference).',
  },
];

export function MobilityPage() {
  const { decision, airQuality, userProfile, addImpactLog, pushToast } = useApp();
  const [distanceKm, setDistanceKm] = useState<string>('8');
  const [selectedMode, setSelectedMode] = useState<TravelMethod>('public_transport');
  const [baselineMode, setBaselineMode] = useState<TravelMethod>('private_vehicle');

  const parsedDistance = Number(distanceKm);
  const validDistance = Number.isFinite(parsedDistance) && parsedDistance > 0 && parsedDistance <= 500;

  const comparison = useMemo(() => {
    if (!validDistance) return null;
    const chosen = MOBILITY_OPTIONS.find((m) => m.id === selectedMode)!;
    const base = MOBILITY_OPTIONS.find((m) => m.id === baselineMode)!;
    const chosenKg = Number((chosen.factorKgPerKm * parsedDistance).toFixed(2));
    const baseKg = Number((base.factorKgPerKm * parsedDistance).toFixed(2));
    const avoidedKg = Number(Math.max(0, baseKg - chosenKg).toFixed(2));
    return {
      chosen,
      base,
      chosenKg,
      baseKg,
      avoidedKg,
    };
  }, [validDistance, parsedDistance, selectedMode, baselineMode]);

  const handleLogTrip = () => {
    if (!comparison) return;
    if (selectedMode === 'private_vehicle') {
      pushToast({
        title: 'Select a lower-emission mode to log',
        description: 'Choose public transport, carpooling, walking, cycling, or EV.',
        variant: 'warning',
      });
      return;
    }

    const logType =
      selectedMode === 'public_transport'
        ? 'public_transport'
        : selectedMode === 'carpooling'
          ? 'carpool'
          : 'active_travel';

    addImpactLog({
      type: logType,
      label: `${comparison.chosen.label} (${parsedDistance} km vs ${comparison.base.label})`,
      distanceKm: parsedDistance,
      estimatedCo2AvoidedKg: comparison.avoidedKg,
    });

    pushToast({
      title: 'Trip logged to Impact Tracker',
      description: `Estimated ~${comparison.avoidedKg} kg CO₂e avoided (illustrative estimate).`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          Low-Emission Transport
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          Green Mobility Advisor
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Compare transport options based on current US AQI ({airQuality?.current.usAqi ?? '—'})
          and your preferred travel ({userProfile.preferredTravel.replace('_', ' ')}).
        </p>
      </div>

      {/* Decision Engine Commute Callout */}
      <Card className="border-emerald-300/80 bg-gradient-to-r from-emerald-50/80 via-sky-50/60 to-white dark:border-emerald-800 dark:from-emerald-950/35 dark:via-sky-950/25 dark:to-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-emerald-900 dark:text-emerald-200">
            {decision?.mobilityGuidance.headline}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-sm">
          <p>{decision?.mobilityGuidance.recommendation}</p>
          {decision?.mobilityGuidance.preferredTravelNote && (
            <p className="text-xs text-muted-foreground">
              {decision.mobilityGuidance.preferredTravelNote}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Interactive Trip Comparator */}
      <Card className="border-sky-200/80 dark:border-sky-900/50">
        <CardHeader>
          <CardTitle className="text-base font-bold">Compare Commute Alternatives</CardTitle>
          <CardDescription>
            Enter a one-way trip distance to see illustrative emission estimates using standard
            reference factors.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="trip-distance" className="block text-xs font-semibold text-muted-foreground">
                Trip Distance (km)
              </label>
              <input
                id="trip-distance"
                type="number"
                min={0.5}
                max={500}
                step={0.5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="chosen-mode" className="block text-xs font-semibold text-muted-foreground">
                Alternative Option
              </label>
              <select
                id="chosen-mode"
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value as TravelMethod)}
                className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {MOBILITY_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="baseline-mode" className="block text-xs font-semibold text-muted-foreground">
                Compared Against
              </label>
              <select
                id="baseline-mode"
                value={baselineMode}
                onChange={(e) => setBaselineMode(e.target.value as TravelMethod)}
                className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {MOBILITY_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!validDistance ? (
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              Enter a valid trip distance between 0.5 and 500 km to compute an illustrative
              comparison.
            </p>
          ) : (
            comparison && (
              <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50/60 via-white to-emerald-50/60 p-4 dark:border-sky-900/50 dark:from-sky-950/25 dark:via-card dark:to-emerald-950/25">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border bg-card/80 p-3">
                    <p className="text-xs text-muted-foreground">
                      {comparison.chosen.label} (Estimate)
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-sky-600 dark:text-sky-400">
                      {comparison.chosenKg} kg CO₂e
                    </p>
                  </div>
                  <div className="rounded-xl border bg-card/80 p-3">
                    <p className="text-xs text-muted-foreground">
                      {comparison.base.label} (Baseline Estimate)
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-orange-600 dark:text-orange-400">
                      {comparison.baseKg} kg CO₂e
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
                    <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      Estimated Difference Avoided
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                      ~{comparison.avoidedKg} kg CO₂e
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 border-t pt-3 sm:flex-row sm:items-center">
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" aria-hidden="true" />
                    <span>
                      <strong>Assumptions:</strong> Illustrative estimate using average urban
                      passenger factors ({comparison.chosen.factorKgPerKm} vs{' '}
                      {comparison.base.factorKgPerKm} kg CO₂e/km). Real-world savings depend
                      on vehicle efficiency, occupancy, and local electricity mix.
                    </span>
                  </p>
                  <Button
                    size="sm"
                    onClick={handleLogTrip}
                    className="shrink-0 bg-gradient-to-r from-emerald-600 to-sky-500 text-white hover:opacity-95"
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Log Choice
                  </Button>
                </div>
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* All 6 Modes Comparison Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOBILITY_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isPreferred = userProfile.preferredTravel === opt.id;
          return (
            <Card key={opt.id} className={`${opt.cardTint} ${isPreferred ? 'ring-2 ring-emerald-500/60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${opt.iconTint}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{opt.label}</span>
                  </CardTitle>
                  {isPreferred && (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" />
                      Your Default
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Exposure note:</strong> {opt.exposureNote}
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Emissions reference:</strong>{' '}
                  {opt.emissionNote}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
