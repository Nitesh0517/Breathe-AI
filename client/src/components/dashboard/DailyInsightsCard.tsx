import { Link } from 'react-router-dom';
import { CalendarCheck2, CheckCircle2, Wind } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { DecisionEngineOutput, UserProfile } from '@/types';

interface DailyInsightsCardProps {
  decision: DecisionEngineOutput | null;
  userProfile: UserProfile;
}

export function DailyInsightsCard({ decision, userProfile }: DailyInsightsCardProps) {
  const topRecommendations = decision?.dailyPlan.slice(0, 3) ?? [];

  return (
    <Card className="relative overflow-hidden border-sky-200/80 bg-gradient-to-br from-white via-sky-50/45 to-emerald-50/45 dark:border-sky-900/50 dark:from-card dark:via-sky-950/20 dark:to-emerald-950/20 lg:col-span-7">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 via-teal-600 to-sky-700 text-white">
              <Wind className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>AI-Guided Daily Summary &amp; Insights</span>
          </CardTitle>
          <Badge className="border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
            Dominant: {decision?.dominantPollutant.name ?? 'Unavailable'}
            {typeof decision?.dominantPollutant.value === 'number'
              ? ` (${decision.dominantPollutant.value} ${decision.dominantPollutant.unit})`
              : ''}
          </Badge>
        </div>
        <CardDescription>
          Tailored for {userProfile.ageGroup} · {userProfile.preferredTravel.replace('_', ' ')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl border bg-card/80 p-3.5">
          <p className="text-sm leading-relaxed text-foreground">
            {decision?.dailySummary ??
              'Checking current conditions to summarize outdoor and indoor priorities.'}
          </p>
          {decision?.dominantPollutant.explanation && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              <strong className="text-purple-800 dark:text-purple-300">
                Why {decision.dominantPollutant.name} matters:
              </strong>{' '}
              {decision.dominantPollutant.explanation}
            </p>
          )}
        </div>

        {/* Best Outdoor Window + Ventilation */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Best Outdoor Activity Window
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {decision?.bestOutdoorWindow.windowLabel ?? 'Check forecast'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.bestOutdoorWindow.note}
            </p>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-3.5 dark:border-sky-900/60 dark:bg-sky-950/30">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              Indoor Ventilation Guidance
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {decision?.ventilationGuidance.headline ?? 'Ventilation check'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {decision?.ventilationGuidance.detail}
            </p>
          </div>
        </div>

        {/* 3 Most Important Recommendations */}
        {topRecommendations.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Top 3 Recommendations &amp; Indoor Alternatives
            </p>
            <ul className="grid gap-2.5">
              {topRecommendations.map((rec) => (
                <li
                  key={rec.id}
                  className="rounded-xl border bg-card/85 p-3 text-xs"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">{rec.action}</p>
                      <p className="text-muted-foreground">
                        <strong>Why it matters:</strong> {rec.why}
                      </p>
                      <p className="text-sky-800 dark:text-sky-300">
                        <strong>Indoor alternative:</strong> {rec.indoorAlternative}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Link to="/planner">
            <Button
              variant="outline"
              size="sm"
              className="border-emerald-300 bg-white/80 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-card"
            >
              <CalendarCheck2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              Open Smart Daily Planner
            </Button>
          </Link>
          <Link to="/mobility">
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-sky-100/70 dark:hover:bg-sky-950/40"
            >
              Compare Commute Options
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
