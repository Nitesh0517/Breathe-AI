import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, Clock, RefreshCw, Sparkles, Star } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AqiGauge } from '@/components/AqiGauge';
import { AqiStatusBanners } from '@/components/dashboard/AqiStatusBanners';
import { DailyInsightsCard } from '@/components/dashboard/DailyInsightsCard';
import { PollutantGrid } from '@/components/dashboard/PollutantGrid';
import { ForecastChartCard } from '@/components/dashboard/ForecastChartCard';
import { formatTimestamp } from '@/lib/utils';
import { isSameLocation } from '@/lib/location';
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

  const isFavorite = favorites.some((fav) => isSameLocation(fav, selectedLocation));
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
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Remove city from favorites' : 'Save city to favorites'}
              className="rounded-xl border bg-card p-1.5 text-muted-foreground shadow-xs transition hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
            >
              <Star
                aria-hidden="true"
                className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`}
              />
            </button>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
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
            onClick={() => void refreshAirQuality(false, true)}
            disabled={loadingAq}
          >
            <RefreshCw className={`h-4 w-4 ${loadingAq ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh Live Data
          </Button>
          <Link to="/assistant">
            <Button
              size="sm"
              className="bg-gradient-to-r from-emerald-700 to-sky-700 text-white shadow-sm hover:opacity-95"
            >
              <Bot className="h-4 w-4" aria-hidden="true" />
              Ask BreatheWise AI
            </Button>
          </Link>
        </div>
      </div>

      <AqiStatusBanners
        aqiMeta={aqiMeta}
        airQuality={airQuality}
        loadingAq={loadingAq}
        aqError={aqError}
        onRefreshLive={() => void refreshAirQuality(false, true)}
        onLoadDemo={() => void refreshAirQuality(true, true)}
      />

      {/* Skeleton Loading State */}
      {loadingAq && !airQuality ? (
        <div className="grid gap-6 lg:grid-cols-12" role="status" aria-label="Loading air quality data">
          <Skeleton className="h-96 lg:col-span-5" />
          <Skeleton className="h-96 lg:col-span-7" />
          <Skeleton className="h-32 lg:col-span-12" />
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12">
            <Card
              className={`relative overflow-hidden bg-gradient-to-br lg:col-span-5 ${aqiMeta.heroGradientClass}`}
            >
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
                  Observation time: {airQuality ? formatTimestamp(airQuality.current.time) : '—'}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <AqiGauge
                  usAqi={airQuality?.current.usAqi}
                  trend={airQuality?.interpretation.trend}
                  lastUpdated={airQuality ? formatTimestamp(airQuality.fetchedAt) : undefined}
                />
              </CardContent>
            </Card>

            <DailyInsightsCard decision={decision} userProfile={userProfile} />
          </div>

          <PollutantGrid current={airQuality?.current} />

          <ForecastChartCard airQuality={airQuality} disclaimer={decision?.disclaimer} />
        </>
      )}
    </div>
  );
}
