import { getUsAqiVisualMeta } from '@/utils/aqi';
import { Badge } from '@/components/ui/badge';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';

interface AqiGaugeProps {
  usAqi: number | null | undefined;
  trend?: 'improving' | 'worsening' | 'stable' | 'unknown';
}

export function AqiGauge({ usAqi, trend = 'unknown' }: AqiGaugeProps) {
  const meta = getUsAqiVisualMeta(usAqi);
  const hasValue = typeof usAqi === 'number' && !Number.isNaN(usAqi);
  const clamped = hasValue ? Math.min(Math.max(usAqi, 0), 350) : 0;
  const pct = clamped / 350;

  // Semi-circle arc geometry (center 115, 112; radius 86)
  const cx = 115;
  const cy = 112;
  const radius = 86;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  // Indicator dot coordinates along the semi-circle (PI -> 0)
  const angle = Math.PI * (1 - pct);
  const dotX = cx + radius * Math.cos(angle);
  const dotY = cy - radius * Math.sin(angle);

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

  const trendColorClass =
    trend === 'improving'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
      : trend === 'worsening'
        ? 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-300'
        : 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300';

  return (
    <div
      className="flex flex-col items-center justify-center py-2"
      role="region"
      aria-label={`Current US AQI is ${usAqi ?? 'unavailable'}, category ${meta.label}`}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width="230"
          height="134"
          viewBox="0 0 230 134"
          className="overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="aqiEcoSpectrum" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="30%" stopColor="#0EA5E9" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="78%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="aqiActiveArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={meta.ringColor} />
              <stop offset="100%" stopColor={meta.ringEndColor} />
            </linearGradient>
          </defs>

          {/* Subtle full-spectrum background track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#aqiEcoSpectrum)"
            strokeOpacity="0.18"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Active US AQI arc */}
          {hasValue && (
            <>
              <path
                d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
                fill="none"
                stroke="url(#aqiActiveArc)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <circle
                cx={dotX}
                cy={dotY}
                r="6.5"
                fill="#FFFFFF"
                stroke={meta.ringEndColor}
                strokeWidth="3.5"
              />
            </>
          )}
        </svg>

        <div className="absolute bottom-2 flex flex-col items-center text-center">
          <span className="rounded-full bg-background/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground shadow-xs">
            US AQI
          </span>
          <span className={`mt-0.5 font-display text-4xl font-extrabold ${meta.textClass}`}>
            {hasValue ? Math.round(usAqi) : '—'}
          </span>
        </div>
      </div>

      {/* Category & Scale bar */}
      <div className="mt-2 flex w-full max-w-[220px] items-center gap-1" aria-hidden="true">
        <span className="h-1.5 flex-1 rounded-full bg-emerald-500" />
        <span className="h-1.5 flex-1 rounded-full bg-amber-400" />
        <span className="h-1.5 flex-1 rounded-full bg-orange-500" />
        <span className="h-1.5 flex-1 rounded-full bg-red-500" />
        <span className="h-1.5 flex-1 rounded-full bg-purple-500" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Badge className={meta.badgeClass}>{meta.label}</Badge>
        <Badge className={trendColorClass}>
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
