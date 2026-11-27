import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bot,
  CalendarCheck2,
  Car,
  Clock,
  CloudFog,
  CloudSun,
  Droplets,
  Flame,
  Info,
  RefreshCw,
  Sparkles,
  Star,
  Sun,
  Wind,
  Zap,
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
        icon: Droplets,
        cardTint:
          'border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card',
        iconTint: 'bg-purple-100 text-purple-600 dark:bg-purple-950/80 dark:text-purple-300',
      },
      {
        label: 'PM10',
        sub: 'Coarse dust & smoke (≤10 µm)',
        value: formatPollutantValue(c?.pm10),
        icon: CloudFog,
        cardTint:
          'border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white dark:border-amber-900/60 dark:from-amber-950/30 dark:to-card',
        iconTint: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
      },
      {
        label: 'CO',
        sub: 'Carbon monoxide',
        value: formatPollutantValue(c?.carbonMonoxide),
        icon: Flame,
        cardTint:
          'border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white dark:border-orange-900/60 dark:from-orange-950/30 dark:to-card',
        iconTint: 'bg-orange-100 text-orange-600 dark:bg-orange-950/80 dark:text-orange-300',
      },
      {
        label: 'NO₂',
        sub: 'Nitrogen dioxide',
        value: formatPollutantValue(c?.nitrogenDioxide),
        icon: Car,
        cardTint:
          'border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card',
        iconTint: 'bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-300',
      },
      {
        label: 'SO₂',
        sub: 'Sulfur dioxide',
        value: formatPollutantValue(c?.sulphurDioxide),
        icon: Zap,
        cardTint:
          'border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-white dark:border-indigo-900/60 dark:from-indigo-950/30 dark:to-card',
        iconTint: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-300',
      },
      {
        label: 'Ozone (O₃)',
        sub: 'Ground-level ozone',
        value: formatPollutantValue(c?.ozone),
        icon: Sun,
        cardTint:
          'border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white dark:border-emerald-900/60 dark:from-emerald-950/30 dark:to-card',
        iconTint: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
      },
    ];
  }, [airQuality]);

  const aqiMeta = getUsAqiVisualMeta(airQuality?.current.usAqi);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>
                {getGreeting()} · {userProfile.lifestyle.replace('_', ' ')} profile
              </span>
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              {selectedLocation.displayName}
            </h1>
            <button
              type="button"
              onClick={() => toggleFavorite(selectedLocation)}
              aria-label={isFavorite ? 'Remove city from favorites' : 'Save city to favorites'}
              className="rounded-xl border bg-card p-1.5 text-muted-foreground shadow-xs transition hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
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
            <Button
              size="sm"
              className="bg-gradient-to-r from-emerald-600 to-sky-500 text-white shadow-sm hover:opacity-95"
            >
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
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-4 text-amber-950 dark:border-amber-800 dark:from-amber-950/50 dark:to-orange-950/40 dark:text-amber-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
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
        <Card className="border-red-300 bg-gradient-to-r from-red-50 to-orange-50/70 dark:border-red-800 dark:from-red-950/35 dark:to-orange-950/25">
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
          <Skeleton className="h-80 lg:col-span-5" />
          <Skeleton className="h-80 lg:col-span-7" />
          <Skeleton className="h-32 lg:col-span-12" />
        </div>
      ) : (
        <>
          {/* Gradient AQI Hero Section */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card
              className={`relative overflow-hidden bg-gradient-to-br lg:col-span-5 ${aqiMeta.heroGradientClass}`}
            >
              {/* Subtle animated background elements */}
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-400/20 blur-2xl"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.45, 0.25] }}
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-emerald-400/20 blur-2xl"
              />

              <CardHeader className="relative pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold">Current US AQI</CardTitle>
                  <Badge variant="outline" className="bg-card/80 backdrop-blur-xs">
                    US EPA Scale
                  </Badge>
                </div>
                <CardDescription>
                  Measured at {airQuality ? formatTimestamp(airQuality.current.time) : '—'}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <AqiGauge
                  usAqi={airQuality?.current.usAqi}
                  trend={airQuality?.interpretation.trend}
                />
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-sky-200/80 bg-gradient-to-br from-white via-sky-50/45 to-emerald-50/45 dark:border-sky-900/50 dark:from-card dark:via-sky-950/20 dark:to-emerald-950/20 lg:col-span-7">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base font-bold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-sky-500 text-white">
                      <Wind className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>AI-Guided Daily Summary</span>
                  </CardTitle>
                  <Badge className="border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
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
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Best Outdoor Window
                    </p>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      {decision?.bestOutdoorWindow.windowLabel ?? 'Check forecast'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {decision?.bestOutdoorWindow.note}
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-3.5 dark:border-sky-900/60 dark:bg-sky-950/30">
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      Window Ventilation
                    </p>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      {decision?.ventilationGuidance.headline ?? 'Ventilation check'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {decision?.ventilationGuidance.detail}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link to="/planner">
                    <Button variant="outline" size="sm" className="border-emerald-300 bg-white/80 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-card">
                      <CalendarCheck2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Open Smart Daily Planner
                    </Button>
                  </Link>
                  <Link to="/mobility">
                    <Button variant="ghost" size="sm" className="hover:bg-sky-100/70 dark:hover:bg-sky-950/40">
                      Compare Commute Options
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 6 Colorful Pollutant Concentrations */}
          <section aria-label="Pollutant concentrations">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Pollutant Concentrations</h2>
              <span className="text-xs text-muted-foreground">
                Units in µg/m³ · Missing values displayed honestly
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
                          <p className="text-sm font-bold">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.sub}</p>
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

          {/* Hourly Forecast Chart with Multi-Gradient Fills */}
          <Card className="overflow-hidden border-sky-200/70 dark:border-sky-900/50">
            <CardHeader className="bg-gradient-to-r from-sky-50/70 via-white to-emerald-50/70 dark:from-sky-950/30 dark:via-card dark:to-emerald-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base font-bold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-300">
                      <CloudSun className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>24-Hour Air Quality Forecast (US AQI &amp; PM2.5)</span>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Hourly projection from Open-Meteo Air Quality API ({airQuality?.location.timezone ?? 'auto'}).
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                    US AQI
                  </Badge>
                  <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    PM2.5
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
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
                        <linearGradient id="aqiSkyFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.38} />
                          <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="pmEmeraldFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                      <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '14px',
                          border: '1px solid hsl(var(--border))',
                          backgroundColor: 'hsl(var(--card))',
                          color: 'hsl(var(--foreground))',
                          fontSize: '12px',
                          boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="usAqi"
                        name="US AQI"
                        stroke="#0EA5E9"
                        strokeWidth={2.5}
                        fill="url(#aqiSkyFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="pm25"
                        name="PM2.5 (µg/m³)"
                        stroke="#059669"
                        strokeWidth={2.25}
                        fill="url(#pmEmeraldFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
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
