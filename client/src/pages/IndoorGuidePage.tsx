import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Fan,
  Flame,
  Flower2,
  Sparkles,
  Wind,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const INDOOR_TOPICS = [
  {
    icon: Fan,
    cardTint:
      'border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card',
    iconTint: 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white',
    title: 'HEPA Air Purifiers',
    points: [
      'Choose a true HEPA (H13 or H14) purifier matched to your room Clean Air Delivery Rate (CADR), rather than ionizers that can emit trace ozone.',
      'Place the unit where family members spend the most hours (bedrooms or living room) and keep doors closed while running.',
      'Vacuum or inspect pre-filters monthly during winter smog peaks so airflow stays effective.',
    ],
  },
  {
    icon: Flame,
    cardTint:
      'border-orange-200/80 bg-gradient-to-br from-orange-50/70 to-white dark:border-orange-900/60 dark:from-orange-950/30 dark:to-card',
    iconTint: 'bg-gradient-to-br from-orange-500 to-amber-500 text-white',
    title: 'Avoiding Indoor Smoke',
    points: [
      'Avoid burning incense sticks, scented candles, mosquito coils, or tobacco indoors—these generate sharp indoor PM2.5 spikes.',
      'Use liquid vaporizers or physical window screens instead of smoldering coils.',
      'Keep indoor heating electric rather than open biomass or unvented combustion.',
    ],
  },
  {
    icon: Sparkles,
    cardTint:
      'border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card',
    iconTint: 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white',
    title: 'Dust Reduction & Cleaning',
    points: [
      'Use damp mopping and microfiber cloths instead of dry brooms or feather dusters, which kick fine particles back into breathing height.',
      'Leave outdoor shoes at the entrance on a washable mat to keep road dust out of living areas.',
      'Choose unscented, low-VOC cleaning solutions instead of aerosol sprays.',
    ],
  },
  {
    icon: ChefHat,
    cardTint:
      'border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white dark:border-emerald-900/60 dark:from-emerald-950/30 dark:to-card',
    iconTint: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white',
    title: 'Kitchen Ventilation',
    points: [
      'Always switch on an externally vented range hood or kitchen exhaust fan before frying, roasting, or using gas burners.',
      'Cover pots where practical and use electric induction cooking when available to lower indoor NO₂.',
      'Keep the kitchen door closed from bedrooms while cooking high-heat meals.',
    ],
  },
];

export function IndoorGuidePage() {
  const { airQuality, decision, selectedLocation } = useApp();
  const shouldOpen = decision?.ventilationGuidance.shouldOpenWindows ?? false;

  return (
    <div className="space-y-6">
      <div>
        <Badge className="border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
          Evidence-Based Indoor Protection
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          Indoor Air Quality Guide
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Practical, scientifically responsible strategies to keep indoor air cleaner during
          urban smog episodes.
        </p>
      </div>

      {/* Live Ventilation Banner */}
      <Card
        className={
          shouldOpen
            ? 'border-emerald-300 bg-gradient-to-r from-emerald-50/80 via-sky-50/60 to-white dark:border-emerald-800 dark:from-emerald-950/40 dark:via-sky-950/25 dark:to-card'
            : 'border-amber-300 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-white dark:border-amber-800 dark:from-amber-950/35 dark:via-orange-950/25 dark:to-card'
        }
      >
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white">
                <Wind className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Ventilation Guidance for {selectedLocation.name}</span>
            </CardTitle>
            <Badge variant={shouldOpen ? 'success' : 'warning'}>
              US AQI {airQuality?.current.usAqi ?? 'Unavailable'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-bold">{decision?.ventilationGuidance.headline}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {decision?.ventilationGuidance.detail}
          </p>
        </CardContent>
      </Card>

      {/* Practical Topics */}
      <div className="grid gap-5 md:grid-cols-2">
        {INDOOR_TOPICS.map((topic) => {
          const Icon = topic.icon;
          return (
            <Card key={topic.title} className={topic.cardTint}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-3 text-base font-bold">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${topic.iconTint}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span>{topic.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-foreground/85">
                  {topic.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Indoor Plants Myth vs Evidence */}
      <Card className="border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-emerald-50/50 dark:border-amber-800 dark:from-amber-950/25 dark:via-card dark:to-emerald-950/20">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Flower2 className="h-5 w-5 text-amber-500" aria-hidden="true" />
              <span>Indoor Plants: Myths vs. Scientific Evidence</span>
            </CardTitle>
            <Badge variant="warning">Myth Busting</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-red-200/80 bg-red-50/50 p-4 dark:border-red-900/60 dark:bg-red-950/25">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Common Myth</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              &ldquo;Placing a few snake plants or peace lilies in a bedroom purifies hazardous
              PM2.5 smog and replaces ventilation or filtration.&rdquo;
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Scientific Evidence</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              Controlled building-science studies show ordinary houseplants remove pollutants
              far too slowly to protect indoor air during urban pollution events. Keep plants
              for greenery and well-being, but rely on <strong>source control</strong>,{' '}
              <strong>kitchen exhaust</strong>, and <strong>true HEPA filtration</strong> for
              meaningful particle reduction.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
