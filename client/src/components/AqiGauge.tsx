import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { getUsAqiVisualMeta, US_AQI_SCALE_BANDS } from '@/utils/aqi';
import { Badge } from '@/components/ui/badge';

interface AqiGaugeProps {
  usAqi: number | null | undefined;
  trend?: 'improving' | 'worsening' | 'stable' | 'unknown';
  lastUpdated?: string;
}

export function AqiGauge({ usAqi, trend = 'unknown', lastUpdated }: AqiGaugeProps) {
  const meta = getUsAqiVisualMeta(usAqi);
  const hasValue = typeof usAqi === 'number' && !Number.isNaN(usAqi);
  const clamped = hasValue ? Math.min(Math.max(usAqi, 0), 500) : 0;
  const pct = clamped / 500;

  // Semi-circle arc geometry (center 120, 114; radius 88)
  const cx = 120;
  const cy = 114;
  const radius = 88;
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
      className="flex flex-col items-center justify-center py-1"
      role="region"
      aria-label={`Current US AQI is ${usAqi ?? 'unavailable'}, category ${meta.label}`}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width="240"
          height="136"
          viewBox="0 0 240 136"
          className="overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="aqiEcoSpectrum" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="20%" stopColor="#F59E0B" />
              <stop offset="40%" stopColor="#F97316" />
              <stop offset="60%" stopColor="#EF4444" />
              <stop offset="80%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
            <linearGradient id="aqiActiveArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={meta.ringColor} />
              <stop offset="100%" stopColor={meta.ringEndColor} />
            </linearGradient>
          </defs>

          {/* Scale tick labels at 0 and 500 */}
          <text x="20" y="130" className="fill-muted-foreground text-[10px] font-medium">
            0
          </text>
          <text x="204" y="130" className="fill-muted-foreground text-[10px] font-medium">
            500
          </text>

          {/* Full-spectrum background track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#aqiEcoSpectrum)"
            strokeOpacity="0.22"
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
              {/* Subtle pulsing halo around active indicator */}
              <motion.circle
                cx={dotX}
                cy={dotY}
                r="10"
                fill={meta.ringEndColor}
                initial={{ opacity: 0.35, scale: 0.9 }}
                animate={{ opacity: [0.45, 0.12, 0.45], scale: [0.95, 1.35, 0.95] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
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

        <div className="absolute bottom-3 flex flex-col items-center text-center">
          <span className="rounded-full bg-card/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground shadow-xs">
            US AQI · EPA Scale
          </span>
          <span className={`mt-1 font-display text-4xl font-extrabold ${meta.textClass}`}>
            {hasValue ? Math.round(usAqi) : '—'}
          </span>
        </div>
      </div>

      {/* Category & Trend badges (Text + Color for accessibility) */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Badge className={meta.badgeClass}>{meta.label}</Badge>
        <Badge className={trendColorClass}>
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{trendText}</span>
        </Badge>
      </div>

      {/* Health Advisory */}
      <div className="mt-3 w-full rounded-xl border bg-card/80 p-3 text-center backdrop-blur-xs">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Health Advisory
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-foreground">{meta.description}</p>
        {lastUpdated && (
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3 text-sky-500" aria-hidden="true" />
            <span>Updated: {lastUpdated}</span>
          </p>
        )}
      </div>

      {/* Accessible US AQI Scale Legend */}
      <div className="mt-3 grid w-full grid-cols-3 gap-1.5 text-[10px]">
        {US_AQI_SCALE_BANDS.map((band) => (
          <div
            key={band.label}
            className="flex items-center gap-1.5 rounded-lg border bg-card/70 px-2 py-1"
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${band.colorClass}`} aria-hidden="true" />
            <span className="truncate font-medium text-foreground">
              {band.label} <span className="text-muted-foreground">{band.range}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
