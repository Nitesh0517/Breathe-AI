import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  CalendarCheck2,
  Clock,
  CloudSun,
  Info,
  RefreshCw,
  Star,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { Skeleton } from '@/components/ui/skeleton';
import { AqiGauge } from '@/components/AqiGauge';
import { formatHourTick, formatPollutantValue, formatTimestamp } from '@/lib/utils';
import { getUsAqiVisualMeta } from '@/utils/aqi';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const {
    selectedLocation,
    favorites,
    toggleFavorite,
    airQuality,
    decision,
    loadingAq,
    aqError,
    refreshAirQuality,
    userProfile,
  } = useApp();

  const isFavorite = favorites.some(
    (f) =>
      Math.abs(f.latitude - selectedLocation.latitude) < 0.01 &&
      Math.abs(f.longitude - selectedLocation.longitude) < 0.01,
  );

  const chartData = useMemo(() => {
    if (!airQuality?.hourly) return [];
    return airQuality.hourly.slice(0, 24).map((pt) => ({
      hour: formatHourTick(pt.time),
      usAqi: pt.usAqi,
      pm25: pt.pm25,
      pm10: pt.pm10,
    }));
  }, [airQuality]);

  const pollutantCards = useMemo(() => {
    const c = airQuality?.current;
    return [
      {
        label: 'PM2.5',
        sub: 'Fine particles (≤2.5 µm)',
        value: formatPollutantValue(c?.pm25),
      },
      {
        label: 'PM10',
        sub: 'Coarse dust & smoke (≤10 µm)',
        value: formatPollutantValue(c?.pm10),
      },
      {
        label: 'CO',
        sub: 'Carbon monoxide',
        value: formatPollutantValue(c?.carbonMonoxide),
      },
      {
        label: 'NO₂',
        sub: 'Nitrogen dioxide',
        value: formatPollutantValue(c?.nitrogenDioxide),
      },
      {
        label: 'SO₂',
        sub: 'Sulfur dioxide',
        value: formatPollutantValue(c?.sulphurDioxide),
      },
      {
        label: 'Ozone (O₃)',
        sub: 'Ground-level ozone',
        value: formatPollutantValue(c?.ozone),
      },
    ];
  }, [airQuality]);

  const aqiMeta = getUsAqiVisualMeta(airQuality?.current.usAqi);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {getGreeting()} · {userProfile.lifestyle.replace('_', ' ')} profile
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              {selectedLocation.displayName}
            </h1>
            <button
              type="button"
              onClick={() => toggleFavorite(selectedLocation)}
              aria-label={isFavorite ? 'Remove city from favorites' : 'Save city to favorites'}
              className="rounded-lg border p-1.5 text-muted-foreground transition hover:bg-muted"
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Last updated:{' '}
              {airQuality ? formatTimestamp(airQuality.fetchedAt) : 'Waiting for data'} ·
              Standard: <strong>US AQI</strong> (explicitly separated from Indian CPCB AQI)
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refreshAirQuality(false)}
            disabled={loadingAq}
          >
            <RefreshCw className={`h-4 w-4 ${loadingAq ? 'animate-spin' : ''}`} />
            Refresh Live Data
          </Button>
          <Link to="/assistant">
            <Button size="sm">
              <Bot className="h-4 w-4" aria-hidden="true" />
              Ask BreatheWise AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Demonstration Mode Notice */}
      {airQuality?.isDemonstration && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Demonstration Mode Active</p>
              <p className="mt-0.5 opacity-90">{airQuality.notice}</p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void refreshAirQuality(false)}
            className="shrink-0 bg-white dark:bg-slate-900"
          >
            Retry Live API
          </Button>
        </div>
      )}

      {/* Error State without fabricating random AQI */}
      {aqError && !loadingAq && (
        <Card className="border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-red-900 dark:text-red-200">
                  Live Air Quality Data Temporarily Unavailable
                </h2>
                <p className="mt-1 text-xs text-red-800 dark:text-red-300">
                  {aqError} BreatheWise never invents random AQI readings. You can retry the
                  live Open-Meteo connection or preview the clearly labelled Demonstration Mode.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="outline" onClick={() => void refreshAirQuality(false)}>
                Retry Live API
              </Button>
              <Button size="sm" onClick={() => void refreshAirQuality(true)}>
                Load Demo Snapshot
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skeleton Loading State */}
      {loadingAq && !airQuality ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-5" />
          <Skeleton className="h-72 lg:col-span-7" />
          <Skeleton className="h-32 lg:col-span-12" />
        </div>
      ) : (
        <>
          {/* Top Summary Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Current US AQI</CardTitle>
                  <Badge variant="outline">US EPA Scale</Badge>
                </div>
                <CardDescription>
                  Measured at {airQuality ? formatTimestamp(airQuality.current.time) : '—'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AqiGauge
                  usAqi={airQuality?.current.usAqi}
                  trend={airQuality?.interpretation.trend}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Wind className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>AI-Guided Daily Summary</span>
                  </CardTitle>
                  <Badge className={aqiMeta.badgeClass}>
                    Dominant: {decision?.dominantPollutant.name ?? 'Unavailable'}
                  </Badge>
                </div>
                <CardDescription>
                  Tailored for {userProfile.ageGroup} · {userProfile.preferredTravel.replace('_', ' ')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-foreground">
                  {decision?.dailySummary ??
                    'Checking current conditions to summarize outdoor and indoor priorities.'}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border bg-background p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Best Outdoor Window
                    </p>
                    <p className="mt-1 text-sm font-bold text-primary">
                      {decision?.bestOutdoorWindow.windowLabel ?? 'Check forecast'}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {decision?.bestOutdoorWindow.note}
                    </p>
                  </div>

                  <div className="rounded-xl border bg-background p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Window Ventilation
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {decision?.ventilationGuidance.headline ?? 'Ventilation check'}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {decision?.ventilationGuidance.detail}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link to="/planner">
                    <Button variant="outline" size="sm">
                      <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                      Open Smart Daily Planner
                    </Button>
                  </Link>
                  <Link to="/mobility">
                    <Button variant="ghost" size="sm">
                      Compare Commute Options
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 6 Pollutant Concentrations */}
          <section aria-label="Pollutant concentrations">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pollutant Concentrations</h2>
              <span className="text-xs text-muted-foreground">
                Units in µg/m³ · Missing values displayed honestly
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pollutantCards.map((item) => (
                <Card key={item.label}>
                  <CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.sub}</p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap font-display text-lg font-bold text-foreground">
                      {item.value}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Hourly Forecast Chart */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CloudSun className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>24-Hour Air Quality Forecast (US AQI &amp; PM2.5)</span>
                  </CardTitle>
                  <CardDescription>
                    Hourly projection from Open-Meteo Air Quality API ({airQuality?.location.timezone ?? 'auto'}).
                  </CardDescription>
                </div>
                <Badge variant="secondary">24h Horizon</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {chartData.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Hourly forecast points are unavailable right now.
                </p>
              ) : (
                <div
                  className="h-72 w-full"
                  role="img"
                  aria-label="Line and area chart showing 24-hour forecast of US AQI and PM2.5 levels."
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0F766E" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#0F766E" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid hsl(var(--border))',
                          backgroundColor: 'hsl(var(--card))',
                          color: 'hsl(var(--foreground))',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="usAqi"
                        name="US AQI"
                        stroke="#0F766E"
                        strokeWidth={2.5}
                        fill="url(#aqiFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="pm25"
                        name="PM2.5 (µg/m³)"
                        stroke="#10B981"
                        strokeWidth={2}
                        fillOpacity={0}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Data source: {airQuality?.source ?? 'Open-Meteo Air Quality API'}
                </span>
                <span>{decision?.disclaimer}</span>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
