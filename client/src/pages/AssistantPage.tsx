import { useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Cpu,
  Home,
  Leaf,
  Loader2,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { askAssistantApi } from '@/services/api';
import type { AssistantStructuredResponse } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const EXAMPLE_QUESTIONS = [
  'Is it safe to go jogging today?',
  'Should I keep my windows open?',
  'How can I protect my family from winter smog?',
  'What is PM2.5?',
  'What can I do to improve indoor air quality?',
  'What is the best time for outdoor activities?',
  'How can I reduce my daily carbon footprint?',
];

export function AssistantPage() {
  const { selectedLocation, airQuality, userProfile, pushToast } = useApp();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AssistantStructuredResponse | null>(null);
  const [lastAsked, setLastAsked] = useState<string>('');

  const handleAsk = async (qText: string) => {
    const trimmed = qText.trim();
    if (trimmed.length < 3) {
      setError('Please enter a question of at least 3 characters.');
      return;
    }

    setLoading(true);
    setError(null);
    setLastAsked(trimmed);

    try {
      const data = await askAssistantApi({
        question: trimmed,
        location: selectedLocation.displayName,
        airQuality,
        userProfile,
      });
      setResponse(data);
      setQuestion('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI assistant.';
      setError(msg);
      pushToast({
        title: 'Assistant request failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge>Structured Environmental Guidance</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            AI Air Quality Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Grounded in {selectedLocation.displayName} readings (US AQI:{' '}
            {airQuality?.current.usAqi ?? 'Unavailable'}) and your{' '}
            {userProfile.lifestyle.replace('_', ' ')} profile.
          </p>
        </div>
      </div>

      {/* Prompt Input Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ask a Question</CardTitle>
          <CardDescription>
            Choose a quick prompt or ask about outdoor timing, ventilation, commuting, or pollutants.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk(question);
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="assistant-question-input" className="sr-only">
              Ask the AI Air Quality Assistant
            </label>
            <input
              id="assistant-question-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Is it safe to go jogging today?"
              maxLength={600}
              className="flex-1 rounded-xl border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Ask Assistant
                </>
              )}
            </Button>
          </form>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Suggested Questions
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleAsk(q)}
                  className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:bg-primary/5 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Empty State */}
      {!response && !loading && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Bot className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold">Ready for your air quality question</h2>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              Every answer includes 7 structured sections: Situation Summary, Pollution
              Analysis, Recommended Actions, Indoor Protection, Outdoor Guidance, Sustainable
              Alternatives, and Environmental Impact.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Structured 7-Section Response */}
      {response && (
        <div className="space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Guidance for: &ldquo;{lastAsked}&rdquo;
            </p>
            <div className="flex items-center gap-2">
              {response.source === 'gemini' ? (
                <Badge variant="success">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Gemini AI ({response.modelUsed || 'Flash'})</span>
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <Cpu className="h-3 w-3" aria-hidden="true" />
                  <span>Rule-Based Decision Engine (Fallback)</span>
                </Badge>
              )}
            </div>
          </div>

          {response.fallbackReason && (
            <p className="rounded-xl border bg-muted/50 px-3.5 py-2 text-xs text-muted-foreground">
              {response.fallbackReason}
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {/* 1. Situation Summary */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">
                  1. Situation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{response.situationSummary}</p>
              </CardContent>
            </Card>

            {/* 2. Pollution Analysis */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">
                  2. Pollution Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{response.pollutionAnalysis}</p>
              </CardContent>
            </Card>
          </div>

          {/* 3. Recommended Actions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">
                3. Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {response.recommendedActions.map((item, idx) => (
                <div key={idx} className="rounded-xl border bg-background p-3.5">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="text-sm font-semibold">{item.action}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {/* 4. Indoor Protection */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>4. Indoor Protection</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-foreground">
                  {response.indoorProtection.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 5. Outdoor Activity Guidance */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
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
            {/* 6. Sustainable Alternatives */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                  <span>6. Sustainable Alternatives</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-foreground">
                  {response.sustainableAlternatives.map((alt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{alt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 7. Explanation of Environmental Impact */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">
                  7. Environmental Impact Explanation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">
                  {response.environmentalImpactExplanation}
                </p>
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">{response.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
