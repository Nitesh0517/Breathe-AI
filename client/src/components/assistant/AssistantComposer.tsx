import { AlertCircle, Bot, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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

interface AssistantComposerProps {
  question: string;
  onQuestionChange: (val: string) => void;
  onSubmitQuestion: (qText: string) => void;
  loading: boolean;
  validationError: string | null;
}

export function AssistantComposer({
  question,
  onQuestionChange,
  onSubmitQuestion,
  loading,
  validationError,
}: AssistantComposerProps) {
  return (
    <Card className="border-sky-200/80 bg-gradient-to-br from-white via-sky-50/40 to-purple-50/35 dark:border-sky-900/50 dark:from-card dark:via-sky-950/20 dark:to-purple-950/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 via-teal-600 to-sky-700 text-white shadow-sm">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base font-bold">Ask BreatheWise AI</CardTitle>
            <CardDescription>
              Choose a suggestion chip or ask about workouts, indoor ventilation, commuting, or
              pollutants.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitQuestion(question);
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
            onChange={(e) => onQuestionChange(e.target.value)}
            placeholder="e.g., Is it safe to go jogging today?"
            maxLength={600}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'assistant-validation-error' : undefined}
            className="flex-1 rounded-xl border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-emerald-700 via-teal-700 to-sky-700 text-white shadow-sm hover:opacity-95"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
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
                onClick={() => onSubmitQuestion(item.text)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-50 ${item.chipClass}`}
              >
                {item.text}
              </button>
            ))}
          </div>
        </div>

        {validationError && (
          <div
            id="assistant-validation-error"
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
