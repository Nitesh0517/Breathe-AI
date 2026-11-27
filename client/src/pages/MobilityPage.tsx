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
  /** Reference emission factor in kg CO2e per passenger-km (approximate global urban averages) */
  factorKgPerKm: number;
  exposureNote: string;
  emissionNote: string;
}

const MOBILITY_OPTIONS: MobilityOptionMeta[] = [
  {
    id: 'walking',
    label: 'Walking',
    icon: Footprints,
    factorKgPerKm: 0,
    exposureNote: 'Best on quiet residential lanes; avoid heavy arterial roads when US AQI > 100.',
    emissionNote: 'Zero tailpipe emissions.',
  },
  {
    id: 'cycling',
    label: 'Cycling',
    icon: Bike,
    factorKgPerKm: 0,
    exposureNote: 'Higher breathing rate increases particle intake in heavy smog—pause vigorous rides if US AQI > 150.',
    emissionNote: 'Zero tailpipe emissions.',
  },
  {
    id: 'public_transport',
    label: 'Public transport',
    icon: Bus,
    factorKgPerKm: 0.055,
    exposureNote: 'Enclosed metro/AC buses shield riders better than open roadside waiting.',
    emissionNote: 'Approx. 0.055 kg CO₂e/pkm (blended urban bus/rail reference).',
  },
  {
    id: 'carpooling',
    label: 'Carpooling',
    icon: Users,
    factorKgPerKm: 0.085,
    exposureNote: 'Use cabin recirculation in congestion to limit exhaust infiltration.',
    emissionNote: 'Approx. 0.085 kg CO₂e/pkm assuming 2+ occupants sharing a mid-size car.',
  },
  {
    id: 'electric_mobility',
    label: 'Electric mobility',
    icon: Zap,
    factorKgPerKm: 0.05,
    exposureNote: 'Zero tailpipe NO₂ on streets; still generates brake/tire dust.',
    emissionNote: 'Approx. 0.050 kg CO₂e/pkm (grid-electricity lifecycle varies by region).',
  },
  {
    id: 'private_vehicle',
    label: 'Conventional private vehicle',
    icon: Car,
    factorKgPerKm: 0.17,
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
        <Badge>Low-Emission Transport</Badge>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Green Mobility Advisor
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Compare transport options based on current US AQI ({airQuality?.current.usAqi ?? '—'})
          and your preferred travel ({userProfile.preferredTravel.replace('_', ' ')}).
        </p>
      </div>

      {/* Decision Engine Commute Callout */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{decision?.mobilityGuidance.headline}</CardTitle>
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
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Compare Commute Alternatives</CardTitle>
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
              <div className="rounded-2xl border bg-background p-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {comparison.chosen.label} (Estimate)
                    </p>
                    <p className="font-display text-2xl font-bold text-primary">
                      {comparison.chosenKg} kg CO₂e
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {comparison.base.label} (Baseline Estimate)
                    </p>
                    <p className="font-display text-2xl font-bold">
                      {comparison.baseKg} kg CO₂e
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Estimated Difference Avoided
                    </p>
                    <p className="font-display text-2xl font-bold text-accent">
                      ~{comparison.avoidedKg} kg CO₂e
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 border-t pt-3 sm:flex-row sm:items-center">
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>Assumptions:</strong> Illustrative estimate using average urban
                      passenger factors ({comparison.chosen.factorKgPerKm} vs{' '}
                      {comparison.base.factorKgPerKm} kg CO₂e/km). Real-world savings depend
                      on vehicle efficiency, occupancy, and local electricity mix.
                    </span>
                  </p>
                  <Button size="sm" onClick={handleLogTrip} className="shrink-0">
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
            <Card key={opt.id} className={isPreferred ? 'border-primary/50' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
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
