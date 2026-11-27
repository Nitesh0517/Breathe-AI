import { useMemo, useState } from 'react';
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

  const stats = useMemo(() => {
    const habitsCompleted = impactLogs.filter((l) => l.type === 'habit').length;
    const publicTransportChoices = impactLogs.filter((l) => l.type === 'public_transport').length;
    const carpoolChoices = impactLogs.filter((l) => l.type === 'carpool').length;
    const activeChoices = impactLogs.filter((l) => l.type === 'active_travel').length;

    const totalAvoidedKg = impactLogs.reduce(
      (sum, item) => sum + (typeof item.estimatedCo2AvoidedKg === 'number' ? item.estimatedCo2AvoidedKg : 0),
      0,
    );

    // Transparent environmental awareness score out of 100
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
    const km = Number(tripKm);
    if (!Number.isFinite(km) || km <= 0 || km > 300) {
      pushToast({
        title: 'Enter a valid distance (0.5–300 km)',
        variant: 'warning',
      });
      return;
    }

    // Transparent difference vs solo private car (0.17 kg/km)
    const factor = mode === 'public_transport' ? 0.055 : 0.085;
    const avoided = Number(((0.17 - factor) * km).toFixed(2));
    addImpactLog({
      type: mode,
      label:
        mode === 'public_transport'
          ? `Public transport trip (${km} km)`
          : `Shared carpool trip (${km} km)`,
      distanceKm: km,
      estimatedCo2AvoidedKg: avoided,
    });
    pushToast({
      title: 'Logged to Environmental Impact Tracker',
      description: `Illustrative estimate: ~${avoided} kg CO₂e avoided vs solo car.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge>Transparent Habit Tracking</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Environmental Impact Tracker
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your sustainable daily routines and mobility swaps with transparent
            estimation formulas.
          </p>
        </div>

        {impactLogs.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearImpactLogs}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Reset Log
          </Button>
        )}
      </div>

      {/* Transparency Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-xs leading-relaxed text-foreground"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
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
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Habits Completed</span>
              <CheckCircle2 className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{stats.habitsCompleted}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Public Transport</span>
              <Bus className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">
              {stats.publicTransportChoices}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Carpool Choices</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{stats.carpoolChoices}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Est. CO₂e Avoided</span>
              <Leaf className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">
              {stats.totalAvoidedKg > 0 ? `~${stats.totalAvoidedKg} kg` : '0 kg'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-primary">
              <span className="font-semibold">Awareness Score</span>
              <Award className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-primary">
              {stats.awarenessScore}/100
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action Logger + Weekly Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Log a Clean-Air Choice</CardTitle>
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
                className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={() => quickLogTransit('public_transport')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Log Public Transport Trip
              </Button>
              <Button variant="outline" onClick={() => quickLogTransit('carpool')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Log Carpooling Trip
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  addImpactLog({
                    type: 'habit',
                    label: 'Avoided indoor smoke / verified air quality before activity',
                    estimatedCo2AvoidedKg: null,
                  });
                  pushToast({ title: 'Clean-air habit logged', variant: 'success' });
                }}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Log Daily Clean-Air Habit
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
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
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="actions" name="Actions Logged" fill="#0F766E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Logged Actions</CardTitle>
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
