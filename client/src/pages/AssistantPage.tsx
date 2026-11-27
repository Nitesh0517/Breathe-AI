import { useState } from 'react';
import { motion } from 'framer-motion';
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
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { askAssistantApi } from '@/services/api';
import type { AssistantStructuredResponse } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const EXAMPLE_QUESTIONS = [
  {
    text: 'Is it safe to go jogging today?',
    chipClass:
      'border-emerald-200 bg-emerald-50/80 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100/80 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200',
  },
  {
    text: 'Should I keep my windows open?',
    chipClass:
      'border-sky-200 bg-sky-50/80 text-sky-900 hover:border-sky-400 hover:bg-sky-100/80 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200',
  },
  {
    text: 'How can I protect my family from winter smog?',
    chipClass:
      'border-orange-200 bg-orange-50/80 text-orange-900 hover:border-orange-400 hover:bg-orange-100/80 dark:border-orange-800 dark:bg-orange-950/50 dark:text-orange-200',
  },
  {
    text: 'What is PM2.5?',
    chipClass:
      'border-purple-200 bg-purple-50/80 text-purple-900 hover:border-purple-400 hover:bg-purple-100/80 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200',
  },
  {
    text: 'What can I do to improve indoor air quality?',
    chipClass:
      'border-teal-200 bg-teal-50/80 text-teal-900 hover:border-teal-400 hover:bg-teal-100/80 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200',
  },
  {
    text: 'What is the best time for outdoor activities?',
    chipClass:
      'border-amber-200 bg-amber-50/80 text-amber-900 hover:border-amber-400 hover:bg-amber-100/80 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
  },
  {
    text: 'How can I reduce my daily carbon footprint?',
    chipClass:
      'border-green-200 bg-green-50/80 text-green-900 hover:border-green-400 hover:bg-green-100/80 dark:border-green-800 dark:bg-green-950/50 dark:text-green-200',
  },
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
          <Badge className="border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Structured Environmental Intelligence</span>
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            AI Air Quality Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Grounded in {selectedLocation.displayName} readings (US AQI:{' '}
            {airQuality?.current.usAqi ?? 'Unavailable'}) and your{' '}
            {userProfile.lifestyle.replace('_', ' ')} profile.
          </p>
        </div>
      </div>

      {/* Chat Prompt Composer Card */}
      <Card className="border-sky-200/80 bg-gradient-to-br from-white via-sky-50/40 to-purple-50/35 dark:border-sky-900/50 dark:from-card dark:via-sky-950/20 dark:to-purple-950/20">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-sky-500 to-purple-500 text-white shadow-sm">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Ask BreatheWise AI</CardTitle>
              <CardDescription>
                Choose a suggestion chip or ask about workouts, indoor ventilation, commuting, or pollutants.
              </CardDescription>
            </div>
          </div>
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
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-500 text-white shadow-sm hover:opacity-95"
            >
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
              {EXAMPLE_QUESTIONS.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleAsk(item.text)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-50 ${item.chipClass}`}
                >
                  {item.text}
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

      {/* Animated Loading State */}
      {loading && (
        <Card className="border-purple-200 bg-gradient-to-r from-emerald-50/70 via-sky-50/70 to-purple-50/70 dark:border-purple-900/60 dark:from-emerald-950/30 dark:via-sky-950/30 dark:to-purple-950/30">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-sky-500 to-purple-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5 animate-pulse" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-foreground">
                  Analyzing live air quality &amp; personal profile
                </p>
                <span className="inline-flex gap-1" aria-hidden="true">
                  <motion.span
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  />
                  <motion.span
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    className="h-1.5 w-1.5 rounded-full bg-sky-500"
                  />
                  <motion.span
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    className="h-1.5 w-1.5 rounded-full bg-purple-500"
                  />
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Evaluating US AQI, pollutant drivers, and hourly forecast for {selectedLocation.name}...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!response && !loading && (
        <Card className="border-dashed border-sky-300 bg-gradient-to-br from-sky-50/50 via-white to-emerald-50/50 dark:border-sky-800 dark:from-sky-950/20 dark:via-card dark:to-emerald-950/20">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-sky-500 to-purple-500 text-white shadow-md">
              <Bot className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold">Ready for your air quality question</h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
              Every answer includes 7 structured sections: Situation Summary, Pollution
              Analysis, Recommended Actions, Indoor Protection, Outdoor Guidance, Sustainable
              Alternatives, and Environmental Impact.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Chat Conversation Stream + Structured 7-Section Response */}
      {response && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
          aria-live="polite"
        >
          {/* User Message Bubble */}
          <div className="flex justify-end">
            <div className="flex max-w-xl items-center gap-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-sky-600 to-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm">
              <span>{lastAsked}</span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>

          {/* AI Message Indicator Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-sky-500 to-purple-500 text-white">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">
                  BreatheWise Guidance for: &ldquo;{lastAsked}&rdquo;
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {selectedLocation.displayName}
                </p>
              </div>
            </div>
            <div>
              {response.source === 'gemini' ? (
                <Badge className="border-purple-200 bg-gradient-to-r from-emerald-50 to-purple-50 text-purple-800 dark:border-purple-800 dark:from-emerald-950/60 dark:to-purple-950/60 dark:text-purple-200">
                  <Sparkles className="h-3 w-3 text-purple-600" aria-hidden="true" />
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
            {/* 1. Situation Summary */}
            <Card className="border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white dark:border-sky-900/60 dark:from-sky-950/30 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  1. Situation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{response.situationSummary}</p>
              </CardContent>
            </Card>

            {/* 2. Pollution Analysis */}
            <Card className="border-purple-200/80 bg-gradient-to-br from-purple-50/70 to-white dark:border-purple-900/60 dark:from-purple-950/30 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                  2. Pollution Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{response.pollutionAnalysis}</p>
              </CardContent>
            </Card>
          </div>

          {/* 3. Recommended Actions */}
          <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/65 to-white dark:border-emerald-900/60 dark:from-emerald-950/25 dark:to-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                3. Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {response.recommendedActions.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-emerald-200/70 bg-card p-3.5 shadow-xs dark:border-emerald-900/60"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
            <Card className="border-cyan-200/80 bg-gradient-to-br from-cyan-50/65 to-white dark:border-cyan-900/60 dark:from-cyan-950/25 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>4. Indoor Protection</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-foreground">
                  {response.indoorProtection.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 5. Outdoor Activity Guidance */}
            <Card className="border-amber-200/80 bg-gradient-to-br from-amber-50/65 to-white dark:border-amber-900/60 dark:from-amber-950/25 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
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
            <Card className="border-green-200/80 bg-gradient-to-br from-green-50/65 to-white dark:border-green-900/60 dark:from-green-950/25 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-green-700 dark:text-green-300">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                  <span>6. Sustainable Alternatives</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-foreground">
                  {response.sustainableAlternatives.map((alt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{alt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 7. Explanation of Environmental Impact */}
            <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-sky-50/50 to-white dark:border-emerald-900/60 dark:from-emerald-950/25 dark:via-sky-950/25 dark:to-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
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
        </motion.div>
      )}
    </div>
  );
}
