import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  Bus,
  CheckCircle2,
  Info,
  Leaf,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { calculateMobilityComparison } from '@/constants/mobility';
import { formatTimestamp } from '@/lib/utils';

export function ImpactTrackerPage() {
  const {
    impactLogs,
    addImpactLog,
    clearImpactLogs,
    completedPlanIds,
    userProfile,
    pushToast,
  } = useApp();

  const [tripKm, setTripKm] = useState('6');
  const parsedKm = Number(tripKm);
  const validKm = Number.isFinite(parsedKm) && parsedKm >= 0.5 && parsedKm <= 300;

  const stats = useMemo(() => {
    const habitsCompleted = impactLogs.filter((l) => l.type === 'habit').length;
    const publicTransportChoices = impactLogs.filter((l) => l.type === 'public_transport').length;
    const carpoolChoices = impactLogs.filter((l) => l.type === 'carpool').length;
    const activeChoices = impactLogs.filter((l) => l.type === 'active_travel').length;

    const totalAvoidedKg = impactLogs.reduce(
      (sum, item) =>
        sum + (typeof item.estimatedCo2AvoidedKg === 'number' ? item.estimatedCo2AvoidedKg : 0),
      0,
    );

    const profilePoints = userProfile.onboardingCompleted ? 20 : 10;
    const routinePoints = Math.min(30, completedPlanIds.length * 10);
    const transitPoints = Math.min(30, (publicTransportChoices + carpoolChoices + activeChoices) * 6);
    const habitPoints = Math.min(20, habitsCompleted * 5);
    const awarenessScore = Math.min(100, profilePoints + routinePoints + transitPoints + habitPoints);

    return {
      habitsCompleted,
      publicTransportChoices,
      carpoolChoices,
      activeChoices,
      totalAvoidedKg: Number(totalAvoidedKg.toFixed(2)),
      awarenessScore,
    };
  }, [impactLogs, completedPlanIds.length, userProfile.onboardingCompleted]);

  const weeklyChartData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const buckets = days.map((day) => ({ day, actions: 0 }));
    for (const log of impactLogs) {
      const dt = new Date(log.date);
      if (!Number.isNaN(dt.getTime())) {
        buckets[dt.getDay()].actions += 1;
      }
    }
    return buckets;
  }, [impactLogs]);

  const quickLogTransit = (mode: 'public_transport' | 'carpool') => {
    if (!validKm) {
      pushToast({
        title: 'Enter a valid distance (0.5–300 km)',
        variant: 'warning',
      });
      return;
    }

    const travelMethod = mode === 'carpool' ? 'carpooling' : 'public_transport';
    const { avoidedKg } = calculateMobilityComparison(parsedKm, travelMethod, 'private_vehicle');
    addImpactLog({
      type: mode,
      label:
        mode === 'public_transport'
          ? `Public transport trip (${parsedKm} km)`
          : `Shared carpool trip (${parsedKm} km)`,
      distanceKm: parsedKm,
      estimatedCo2AvoidedKg: avoidedKg,
    });
    pushToast({
      title: 'Logged to Environmental Impact Tracker',
      description: `Illustrative estimate: ~${avoidedKg} kg CO₂e avoided vs solo car.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge className="border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
            Transparent Habit Tracking
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Environmental Impact Tracker
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your sustainable daily routines and mobility swaps with transparent
            estimation formulas.
          </p>
        </div>

        {impactLogs.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearImpactLogs}>
            <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            Reset Log
          </Button>
        )}
      </div>

      {/* Transparency Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50/80 via-emerald-50/50 to-white p-4 text-xs leading-relaxed text-foreground dark:border-sky-900/60 dark:from-sky-950/35 dark:via-emerald-950/25 dark:to-card"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" aria-hidden="true" />
        <p>
          <strong>Methodology &amp; Disclaimer:</strong> User-logged actions represent
          self-reported choices and illustrative estimates—not verified real-world emissions
          reductions. CO₂e estimates are calculated strictly when trip distance is entered,
          comparing 0.055 kg/km (public transit) or 0.085 kg/km (carpool) against a 0.170 kg/km
          solo passenger vehicle baseline.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/75 to-white dark:border-emerald-900/60 dark:from-emerald-950/30 dark:to-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <span>Habits Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold">{stats.habitsCompleted}</p>
          </CardContent>
        </Card>

        <Card className="border-sky-200/80 bg-gradient-to-br from-sky-50/75 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-sky-800 dark:text-sky-300">
              <span>Public Transport</span>
              <Bus className="h-4 w-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold">
              {stats.publicTransportChoices}
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200/80 bg-gradient-to-br from-purple-50/75 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-purple-800 dark:text-purple-300">
              <span>Carpool Choices</span>
              <Users className="h-4 w-4 text-purple-700 dark:text-purple-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold">{stats.carpoolChoices}</p>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80 bg-gradient-to-br from-amber-50/75 to-white dark:border-amber-900/60 dark:from-amber-950/30 dark:to-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-amber-800 dark:text-amber-300">
              <span>Est. CO₂e Avoided</span>
              <Leaf className="h-4 w-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold">
              {stats.totalAvoidedKg > 0 ? `~${stats.totalAvoidedKg} kg` : '0 kg'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-300 bg-gradient-to-br from-emerald-500/15 via-sky-500/15 to-purple-500/15">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
              <span className="font-bold">Awareness Score</span>
              <Award className="h-4 w-4 text-purple-700 dark:text-purple-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
              {stats.awarenessScore}/100
            </p>
            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background/80"
              role="progressbar"
              aria-label="Clean-air awareness score"
              aria-valuenow={stats.awarenessScore}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.awarenessScore}%` }}
                transition={{ duration: 0.45 }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-sky-600 to-purple-600"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action Logger + Weekly Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-emerald-200/80 lg:col-span-5 dark:border-emerald-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">Log a Clean-Air Choice</CardTitle>
            <CardDescription>
              Record a transit or carpool trip with its distance (km) to update your estimate.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="impact-km" className="block text-xs font-semibold text-muted-foreground">
                Trip Distance (km)
              </label>
              <input
                id="impact-km"
                type="number"
                min={0.5}
                max={300}
                step={0.5}
                value={tripKm}
                onChange={(e) => setTripKm(e.target.value)}
                aria-invalid={!validKm}
                aria-describedby={!validKm ? 'impact-km-error' : undefined}
                className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {!validKm && (
                <p
                  id="impact-km-error"
                  role="alert"
                  className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  Enter a valid distance between 0.5 and 300 km.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Button
                onClick={() => quickLogTransit('public_transport')}
                className="bg-gradient-to-r from-emerald-700 to-sky-700 text-white hover:opacity-95"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Log Public Transport Trip
              </Button>
              <Button
                variant="outline"
                className="border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-950/40"
                onClick={() => quickLogTransit('carpool')}
              >
                <Plus className="h-4 w-4 text-purple-700 dark:text-purple-400" aria-hidden="true" />
                Log Carpooling Trip
              </Button>
              <Button
                variant="ghost"
                className="hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                onClick={() => {
                  addImpactLog({
                    type: 'habit',
                    label: 'Avoided indoor smoke / verified air quality before activity',
                    estimatedCo2AvoidedKg: null,
                  });
                  pushToast({ title: 'Clean-air habit logged', variant: 'success' });
                }}
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                Log Daily Clean-Air Habit
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-sky-200/80 lg:col-span-7 dark:border-sky-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Weekly Progress (Actions Logged by Day)</span>
            </CardTitle>
            <CardDescription>
              Awareness score breakdown: Profile ({userProfile.onboardingCompleted ? 20 : 10}/20)
              + Daily Routines ({Math.min(30, completedPlanIds.length * 10)}/30) + Transit (
              {Math.min(30, (stats.publicTransportChoices + stats.carpoolChoices + stats.activeChoices) * 6)}
              /30) + Habits ({Math.min(20, stats.habitsCompleted * 5)}/20).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="h-56 w-full"
              role="img"
              aria-label="Bar chart showing sustainable actions logged across days of the week."
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData}>
                  <defs>
                    <linearGradient id="impactBarFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" />
                      <stop offset="100%" stopColor="#0284C7" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="actions"
                    name="Actions Logged"
                    fill="url(#impactBarFill)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">Recent Logged Actions</CardTitle>
        </CardHeader>
        <CardContent>
          {impactLogs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No actions logged yet. Mark a routine complete in the Daily Planner or log a trip
              above to start tracking.
            </p>
          ) : (
            <ul className="divide-y">
              {impactLogs.slice(0, 12).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{entry.label}</p>
                    <p className="text-xs text-muted-foreground">{formatTimestamp(entry.date)}</p>
                  </div>
                  {typeof entry.estimatedCo2AvoidedKg === 'number' ? (
                    <Badge variant="success">~{entry.estimatedCo2AvoidedKg} kg CO₂e est.</Badge>
                  ) : (
                    <Badge variant="secondary">Exposure / Habit</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
