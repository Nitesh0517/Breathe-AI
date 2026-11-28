import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Clock,
  Info,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const PERIOD_META = {
  morning: {
    icon: Sunrise,
    label: 'Morning',
    cardClass:
      'border-emerald-200/90 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/40 dark:border-emerald-900/70 dark:from-emerald-950/35 dark:via-card dark:to-teal-950/20',
    iconBox:
      'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm',
    whyBox:
      'border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/40',
    whyTitle: 'text-emerald-700 dark:text-emerald-300',
    dotColor: 'bg-emerald-500 ring-emerald-200 dark:ring-emerald-900',
    pillClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
  },
  afternoon: {
    icon: Sun,
    label: 'Afternoon',
    cardClass:
      'border-sky-200/90 bg-gradient-to-br from-sky-50/80 via-white to-cyan-50/40 dark:border-sky-900/70 dark:from-sky-950/35 dark:via-card dark:to-cyan-950/20',
    iconBox:
      'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sm',
    whyBox:
      'border-sky-200/80 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/40',
    whyTitle: 'text-sky-700 dark:text-sky-300',
    dotColor: 'bg-sky-500 ring-sky-200 dark:ring-sky-900',
    pillClass:
      'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
  },
  evening: {
    icon: Moon,
    label: 'Evening',
    cardClass:
      'border-orange-200/90 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 dark:border-orange-900/70 dark:from-amber-950/30 dark:via-card dark:to-orange-950/25',
    iconBox:
      'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm',
    whyBox:
      'border-orange-200/80 bg-orange-50/70 dark:border-orange-900/60 dark:bg-orange-950/40',
    whyTitle: 'text-orange-700 dark:text-orange-300',
    dotColor: 'bg-orange-500 ring-orange-200 dark:ring-orange-900',
    pillClass:
      'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800',
  },
};

export function PlannerPage() {
  const {
    decision,
    loadingAq,
    selectedLocation,
    completedPlanIds,
    togglePlanCompleted,
    userProfile,
  } = useApp();

  const plan = decision?.dailyPlan ?? [];
  const completedCount = plan.filter((item) => completedPlanIds.includes(item.id)).length;
  const progressPct = plan.length > 0 ? Math.round((completedCount / plan.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            Rule-Based Decision Engine
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Smart Daily Planner
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalized routines for {selectedLocation.name} ({userProfile.ageGroup} ·{' '}
            {userProfile.preferredTravel.replace('_', ' ')}). Every action explains why it is
            suggested.
          </p>
        </div>

        <Badge className="self-start border-emerald-300 bg-gradient-to-r from-emerald-50 to-sky-50 px-3 py-1 text-emerald-900 dark:border-emerald-800 dark:from-emerald-950/60 dark:to-sky-950/60 dark:text-emerald-200 sm:self-auto">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>
            {completedCount} of {plan.length} completed today
          </span>
        </Badge>
      </div>

      {/* Animated Daily Progress Bar */}
      <div className="rounded-2xl border bg-card p-4 shadow-card">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-muted-foreground">Daily Clean-Air Routine Progress</span>
          <span className="text-emerald-800 dark:text-emerald-400">{progressPct}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Daily Clean-Air Routine Progress"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-sky-600 to-purple-600"
          />
        </div>
      </div>

      {/* Top Context Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-sky-200/80 bg-gradient-to-br from-sky-50/80 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-300">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Outdoor Activity Window</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-extrabold text-sky-700 dark:text-sky-300">
              {decision?.bestOutdoorWindow.windowLabel ?? 'Loading forecast...'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.bestOutdoorWindow.note}
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200/80 bg-gradient-to-br from-purple-50/75 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950/80 dark:text-purple-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Commute Recommendation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-bold text-foreground">
              {decision?.mobilityGuidance.headline}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.mobilityGuidance.recommendation}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Colorful Timeline List */}
      {loadingAq && plan.length === 0 ? (
        <div className="space-y-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        <div className="relative space-y-5 pl-0 sm:pl-7">
          {/* Colorful timeline rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-2.5 top-6 hidden w-1 rounded-full bg-gradient-to-b from-emerald-400 via-sky-400 to-orange-400 sm:block"
          />

          {plan.map((item) => {
            const meta = PERIOD_META[item.timeOfDay];
            const Icon = meta.icon;
            const isDone = completedPlanIds.includes(item.id);
            return (
              <div key={item.id} className="relative">
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] top-7 hidden h-4 w-4 rounded-full ring-4 sm:block ${
                    isDone ? 'bg-emerald-500 ring-emerald-200 dark:ring-emerald-900' : meta.dotColor
                  }`}
                />

                <Card
                  className={
                    isDone
                      ? 'border-emerald-400 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 dark:border-emerald-700 dark:from-emerald-950/40 dark:to-teal-950/25'
                      : meta.cardClass
                  }
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.iconBox}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <Badge className={meta.pillClass}>{meta.label}</Badge>
                          <CardTitle className="mt-1 text-base font-bold">
                            {item.title}
                          </CardTitle>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => togglePlanCompleted(item.id, item.title)}
                        aria-pressed={isDone}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-150 ${
                          isDone
                            ? 'border-transparent bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-sm'
                            : 'bg-card text-foreground hover:border-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Completed</span>
                          </>
                        ) : (
                          <>
                            <Circle className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                            <span>Mark Complete</span>
                          </>
                        )}
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm font-medium text-foreground">{item.action}</p>

                    <div className={`rounded-xl border p-3.5 ${meta.whyBox}`}>
                      <p className={`flex items-center gap-1.5 text-xs font-bold ${meta.whyTitle}`}>
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Why this is suggested</span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-foreground/85">
                        {item.why}
                      </p>
                    </div>

                    <CardDescription className="text-xs">
                      <strong className="text-foreground">Indoor alternative:</strong>{' '}
                      {item.indoorAlternative}
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
