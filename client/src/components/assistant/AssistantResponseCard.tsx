import { Bot, CheckCircle2, Cpu, Home, Leaf, Sparkles, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AssistantStructuredResponse } from '@/types';

interface AssistantResponseCardProps {
  question: string;
  locationName: string;
  response: AssistantStructuredResponse;
}

export function AssistantResponseCard({
  question,
  locationName,
  response,
}: AssistantResponseCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 via-teal-600 to-sky-700 text-white">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">
              BreatheWise Guidance for: &ldquo;{question}&rdquo;
            </p>
            <p className="text-[11px] text-muted-foreground">{locationName}</p>
          </div>
        </div>
        <div>
          {response.source === 'gemini' ? (
            <Badge className="border-purple-200 bg-gradient-to-r from-emerald-50 to-purple-50 text-purple-800 dark:border-purple-800 dark:from-emerald-950/60 dark:to-purple-950/60 dark:text-purple-200">
              <Sparkles className="h-3 w-3 text-purple-700 dark:text-purple-300" aria-hidden="true" />
              <span>Gemini AI ({response.modelUsed || 'Flash'})</span>
            </Badge>
          ) : (
            <Badge className="border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              <span>Rule-Based Decision Engine (Fallback)</span>
            </Badge>
          )}
        </div>
      </div>

      {response.fallbackReason && (
        <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          {response.fallbackReason}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              1. Situation Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{response.situationSummary}</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300">
              2. Pollution Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{response.pollutionAnalysis}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/65 to-white dark:border-emerald-900/60 dark:from-emerald-950/25 dark:to-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            3. Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 sm:grid-cols-2">
            {response.recommendedActions.map((item, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-emerald-200/70 bg-card p-3.5 shadow-xs dark:border-emerald-900/60"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold">{item.action}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.reason}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-cyan-200/80 bg-gradient-to-br from-cyan-50/65 to-white dark:border-cyan-900/60 dark:from-cyan-950/25 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>4. Indoor Protection</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-foreground">
              {response.indoorProtection.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-600"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80 bg-gradient-to-br from-amber-50/65 to-white dark:border-amber-900/60 dark:from-amber-950/25 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>5. Outdoor Activity Guidance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{response.outdoorActivityGuidance}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-green-200/80 bg-gradient-to-br from-green-50/65 to-white dark:border-green-900/60 dark:from-green-950/25 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-green-800 dark:text-green-300">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              <span>6. Sustainable Alternatives</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-foreground">
              {response.sustainableAlternatives.map((alt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{alt}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-sky-50/50 to-white dark:border-emerald-900/60 dark:from-emerald-950/25 dark:via-sky-950/25 dark:to-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              7. Environmental Impact Explanation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{response.environmentalImpactExplanation}</p>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">{response.disclaimer}</p>
    </div>
  );
}
