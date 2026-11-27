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

const PERIOD_ICON = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Moon,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge>Rule-Based Decision Engine</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Smart Daily Planner
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalized routines for {selectedLocation.name} ({userProfile.ageGroup} ·{' '}
            {userProfile.preferredTravel.replace('_', ' ')}). Every action explains why it is
            suggested.
          </p>
        </div>

        <Badge variant="success" className="self-start sm:self-auto">
          {completedCount} of {plan.length} completed today
        </Badge>
      </div>

      {/* Top Context Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Outdoor Activity Window</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold text-primary">
              {decision?.bestOutdoorWindow.windowLabel ?? 'Loading forecast...'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.bestOutdoorWindow.note}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Commute Recommendation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-bold">{decision?.mobilityGuidance.headline}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.mobilityGuidance.recommendation}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Routine List */}
      {loadingAq && plan.length === 0 ? (
        <div className="space-y-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        <div className="space-y-4">
          {plan.map((item) => {
            const Icon = PERIOD_ICON[item.timeOfDay];
            const isDone = completedPlanIds.includes(item.id);
            return (
              <Card
                key={item.id}
                className={isDone ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/20' : ''}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          {item.timeOfDay}
                        </span>
                        <CardTitle className="text-base">{item.title}</CardTitle>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePlanCompleted(item.id, item.title)}
                      aria-pressed={isDone}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        isDone
                          ? 'border-emerald-500 bg-emerald-600 text-white'
                          : 'bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark Complete</span>
                        </>
                      )}
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm font-medium text-foreground">{item.action}</p>

                  <div className="rounded-xl border bg-background p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Why this is suggested</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.why}
                    </p>
                  </div>

                  <CardDescription className="text-xs">
                    <strong>Indoor alternative:</strong> {item.indoorAlternative}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
