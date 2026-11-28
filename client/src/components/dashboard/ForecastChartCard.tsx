import { useMemo } from 'react';
import { CloudSun, Info } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatHourTick, formatTimestamp } from '@/lib/utils';
import type { AirQualityPayload } from '@/types';

interface ForecastChartCardProps {
  airQuality: AirQualityPayload | null;
  disclaimer?: string;
}

export function ForecastChartCard({ airQuality, disclaimer }: ForecastChartCardProps) {
  const chartData = useMemo(() => {
    if (!airQuality?.hourly) return [];
    return airQuality.hourly.slice(0, 24).map((pt) => ({
      hour: formatHourTick(pt.time),
      fullTime: formatTimestamp(pt.time),
      usAqi: pt.usAqi,
      pm25: pt.pm25,
      pm10: pt.pm10,
    }));
  }, [airQuality]);

  const forecastPeriodLabel = useMemo(() => {
    if (chartData.length < 2) return 'Unavailable';
    return `${chartData[0].fullTime} → ${chartData[chartData.length - 1].fullTime}`;
  }, [chartData]);

  return (
    <Card className="overflow-hidden border-sky-200/70 dark:border-sky-900/50">
      <CardHeader className="bg-gradient-to-r from-sky-50/70 via-white to-emerald-50/70 dark:from-sky-950/30 dark:via-card dark:to-emerald-950/20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300">
                <CloudSun className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>24-Hour Air Quality Forecast (Dual-Axis: US AQI &amp; PM2.5)</span>
            </CardTitle>
            <CardDescription className="mt-1">
              Forecast period: {forecastPeriodLabel} ({airQuality?.location.timezone ?? 'auto'})
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              Left Axis: US AQI
            </Badge>
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Right Axis: PM2.5 (µg/m³)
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
            className="h-[300px] w-full"
            role="img"
            aria-label="Dual-axis chart showing 24-hour forecast of US AQI on the left axis and PM2.5 concentrations in micrograms per cubic meter on the right axis, with a current-time reference line."
          >
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart
                data={chartData}
                margin={{ top: 18, right: 16, left: 4, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="aqiSkyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
                <YAxis
                  yAxisId="aqi"
                  orientation="left"
                  tick={{ fontSize: 11, fill: '#0369A1' }}
                  label={{
                    value: 'US AQI',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: 11, fill: '#0369A1', fontWeight: 600 },
                  }}
                />
                <YAxis
                  yAxisId="pm25"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#047857' }}
                  label={{
                    value: 'PM2.5 (µg/m³)',
                    angle: 90,
                    position: 'insideRight',
                    style: { fontSize: 11, fill: '#047857', fontWeight: 600 },
                  }}
                />
                <Tooltip
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.fullTime || String(_label)
                  }
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid hsl(var(--border))',
                    backgroundColor: 'hsl(var(--card))',
                    color: 'hsl(var(--foreground))',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)',
                  }}
                />
                {chartData[0] && (
                  <ReferenceLine
                    x={chartData[0].hour}
                    yAxisId="aqi"
                    stroke="#6D28D9"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Now',
                      position: 'top',
                      fill: '#6D28D9',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                )}
                <Area
                  yAxisId="aqi"
                  type="monotone"
                  dataKey="usAqi"
                  name="US AQI (Index)"
                  stroke="#0284C7"
                  strokeWidth={2.5}
                  fill="url(#aqiSkyFill)"
                />
                <Line
                  yAxisId="pm25"
                  type="monotone"
                  dataKey="pm25"
                  name="PM2.5 (µg/m³)"
                  stroke="#059669"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#059669' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Data source: {airQuality?.source ?? 'Open-Meteo Air Quality API'}
          </span>
          <span>{disclaimer}</span>
        </div>
      </CardContent>
    </Card>
  );
}
