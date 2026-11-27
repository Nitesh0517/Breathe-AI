import { getUsAqiVisualMeta } from '@/utils/aqi';
import { Badge } from '@/components/ui/badge';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';

interface AqiGaugeProps {
  usAqi: number | null | undefined;
  trend?: 'improving' | 'worsening' | 'stable' | 'unknown';
}

export function AqiGauge({ usAqi, trend = 'unknown' }: AqiGaugeProps) {
  const meta = getUsAqiVisualMeta(usAqi);
  const clamped = typeof usAqi === 'number' && !Number.isNaN(usAqi) ? Math.min(Math.max(usAqi, 0), 350) : 0;
  const pct = clamped / 350;

  // Semi-circle arc geometry
  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const TrendIcon =
    trend === 'improving'
      ? ArrowDownRight
      : trend === 'worsening'
        ? ArrowUpRight
        : ArrowRight;

  const trendText =
    trend === 'improving'
      ? 'Forecast improving'
      : trend === 'worsening'
        ? 'Forecast worsening'
        : trend === 'stable'
          ? 'Forecast steady'
          : 'Trend unavailable';

  return (
    <div
      className="flex flex-col items-center justify-center py-2"
      role="region"
      aria-label={`Current US AQI is ${usAqi ?? 'unavailable'}, category ${meta.label}`}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width="220"
          height="130"
          viewBox="0 0 220 130"
          className="overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M 26 112 A 84 84 0 0 1 194 112"
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
            className="text-muted"
          />
          {typeof usAqi === 'number' && !Number.isNaN(usAqi) && (
            <path
              d="M 26 112 A 84 84 0 0 1 194 112"
              fill="none"
              stroke={meta.ringColor}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 600ms ease, stroke 300ms ease' }}
            />
          )}
        </svg>

        <div className="absolute bottom-2 flex flex-col items-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            US AQI
          </span>
          <span className={`font-display text-4xl font-extrabold ${meta.textClass}`}>
            {typeof usAqi === 'number' && !Number.isNaN(usAqi) ? Math.round(usAqi) : '—'}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Badge className={meta.badgeClass}>{meta.label}</Badge>
        <Badge variant="outline" className="text-muted-foreground">
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{trendText}</span>
        </Badge>
      </div>
      <p className="mt-2 max-w-xs text-center text-xs text-muted-foreground">
        {meta.description}
      </p>
    </div>
  );
}
