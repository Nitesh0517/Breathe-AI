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
    title: 'HEPA Air Purifiers',
    points: [
      'Choose a true HEPA (H13 or H14) purifier matched to your room Clean Air Delivery Rate (CADR), rather than ionizers that can emit trace ozone.',
      'Place the unit where family members spend the most hours (bedrooms or living room) and keep doors closed while running.',
      'Vacuum or inspect pre-filters monthly during winter smog peaks so airflow stays effective.',
    ],
  },
  {
    icon: Flame,
    title: 'Avoiding Indoor Smoke',
    points: [
      'Avoid burning incense sticks, scented candles, mosquito coils, or tobacco indoors—these generate sharp indoor PM2.5 spikes.',
      'Use liquid vaporizers or physical window screens instead of smoldering coils.',
      'Keep indoor heating electric rather than open biomass or unvented combustion.',
    ],
  },
  {
    icon: Sparkles,
    title: 'Dust Reduction & Cleaning',
    points: [
      'Use damp mopping and microfiber cloths instead of dry brooms or feather dusters, which kick fine particles back into breathing height.',
      'Leave outdoor shoes at the entrance on a washable mat to keep road dust out of living areas.',
      'Choose unscented, low-VOC cleaning solutions instead of aerosol sprays.',
    ],
  },
  {
    icon: ChefHat,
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
        <Badge>Evidence-Based Indoor Protection</Badge>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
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
            ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20'
            : 'border-amber-300 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/20'
        }
      >
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Wind className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Ventilation Guidance for {selectedLocation.name}</span>
            </CardTitle>
            <Badge variant={shouldOpen ? 'success' : 'warning'}>
              US AQI {airQuality?.current.usAqi ?? 'Unavailable'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-semibold">{decision?.ventilationGuidance.headline}</p>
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
            <Card key={topic.title}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span>{topic.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {topic.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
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
      <Card className="border-amber-300 dark:border-amber-800">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Flower2 className="h-5 w-5 text-warning" aria-hidden="true" />
              <span>Indoor Plants: Myths vs. Scientific Evidence</span>
            </CardTitle>
            <Badge variant="warning">Myth Busting</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-danger">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Common Myth</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              &ldquo;Placing a few snake plants or peace lilies in a bedroom purifies hazardous
              PM2.5 smog and replaces ventilation or filtration.&rdquo;
            </p>
          </div>

          <div className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Scientific Evidence</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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
