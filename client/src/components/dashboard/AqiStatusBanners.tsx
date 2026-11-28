import { Link } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { AirQualityPayload } from '@/types';
import type { AqiVisualMeta } from '@/utils/aqi';

interface AqiStatusBannersProps {
  aqiMeta: AqiVisualMeta;
  airQuality: AirQualityPayload | null;
  loadingAq: boolean;
  aqError: string | null;
  onRefreshLive: () => void;
  onLoadDemo: () => void;
}

export function AqiStatusBanners({
  aqiMeta,
  airQuality,
  loadingAq,
  aqError,
  onRefreshLive,
  onLoadDemo,
}: AqiStatusBannersProps) {
  return (
    <>
      {/* Critical Pollution Alert Banner (US AQI > 150) */}
      {aqiMeta.isCriticalAlert && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-red-300 bg-gradient-to-r from-red-50 via-orange-50/90 to-white p-4 text-red-950 shadow-card dark:border-red-800 dark:from-red-950/55 dark:via-orange-950/40 dark:to-card dark:text-red-100 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white">
              <AlertOctagon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">
                Critical Air Quality Alert · {aqiMeta.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                Current US AQI is {airQuality?.current.usAqi}. Avoid strenuous outdoor
                workouts, keep street-facing windows closed, and prefer enclosed low-emission
                transit.
              </p>
            </div>
          </div>
          <Link to="/indoor-guide" className="shrink-0">
            <Button size="sm" variant="destructive">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Indoor Protection Steps
            </Button>
          </Link>
        </div>
      )}

      {/* Demonstration Mode Notice */}
      {airQuality?.isDemonstration && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-4 text-amber-950 dark:border-amber-800 dark:from-amber-950/50 dark:to-orange-950/40 dark:text-amber-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <div>
              <p className="font-semibold">Demonstration Mode Active</p>
              <p className="mt-0.5 opacity-90">{airQuality.notice}</p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onRefreshLive}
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
              <Button size="sm" variant="outline" onClick={onRefreshLive}>
                Retry Live API
              </Button>
              <Button size="sm" onClick={onLoadDemo}>
                Load Demo Snapshot
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
