import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Bot, RotateCcw, Sparkles, Trash2, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { askAssistantApi } from '@/services/api';
import type { AssistantStructuredResponse } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AssistantComposer } from '@/components/assistant/AssistantComposer';
import { AssistantResponseCard } from '@/components/assistant/AssistantResponseCard';
import { formatTimestamp } from '@/lib/utils';
import { readStorage, removeStorage, writeStorage } from '@/lib/storage';

const HISTORY_STORAGE_KEY = 'breathewise_assistant_history_v1';

interface ConversationTurn {
  id: string;
  question: string;
  locationName: string;
  askedAt: string;
  response?: AssistantStructuredResponse;
  error?: string;
}

function loadSavedHistory(): ConversationTurn[] {
  const parsed = readStorage<unknown>(HISTORY_STORAGE_KEY, []);
  return Array.isArray(parsed) ? (parsed as ConversationTurn[]).slice(-10) : [];
}

export function AssistantPage() {
  const { selectedLocation, airQuality, userProfile, pushToast } = useApp();
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [history, setHistory] = useState<ConversationTurn[]>(loadSavedHistory);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    writeStorage(HISTORY_STORAGE_KEY, history.slice(-10));
  }, [history]);

  const handleAsk = async (qText: string, retryTurnId?: string) => {
    const trimmed = qText.trim();
    if (trimmed.length < 3) {
      setValidationError('Please enter a question of at least 3 characters.');
      return;
    }

    setValidationError(null);
    setLoading(true);
    setPendingQuestion(trimmed);
    if (!retryTurnId) {
      setQuestion('');
    }

    try {
      const data = await askAssistantApi({
        question: trimmed,
        location: selectedLocation.displayName,
        airQuality,
        userProfile,
      });

      const completedTurn: ConversationTurn = {
        id: retryTurnId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: trimmed,
        locationName: selectedLocation.displayName,
        askedAt: new Date().toISOString(),
        response: data,
      };

      setHistory((prev) =>
        retryTurnId
          ? prev.map((item) => (item.id === retryTurnId ? completedTurn : item))
          : [...prev.slice(-9), completedTurn],
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI assistant.';
      const failedTurn: ConversationTurn = {
        id: retryTurnId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: trimmed,
        locationName: selectedLocation.displayName,
        askedAt: new Date().toISOString(),
        error: msg,
      };

      setHistory((prev) =>
        retryTurnId
          ? prev.map((item) => (item.id === retryTurnId ? failedTurn : item))
          : [...prev.slice(-9), failedTurn],
      );

      pushToast({
        title: 'Assistant request failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setLoading(false);
      setPendingQuestion(null);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    removeStorage(HISTORY_STORAGE_KEY);
    pushToast({ title: 'Conversation history cleared', variant: 'default' });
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

        {history.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearHistory}>
            <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            Clear History ({history.length})
          </Button>
        )}
      </div>

      <AssistantComposer
        question={question}
        onQuestionChange={(val) => {
          setQuestion(val);
          if (validationError && val.trim().length >= 3) {
            setValidationError(null);
          }
        }}
        onSubmitQuestion={(qText) => void handleAsk(qText)}
        loading={loading}
        validationError={validationError}
      />

      {/* Empty State */}
      {history.length === 0 && !loading && (
        <Card className="border-dashed border-sky-300 bg-gradient-to-br from-sky-50/50 via-white to-emerald-50/50 dark:border-sky-800 dark:from-sky-950/20 dark:via-card dark:to-emerald-950/20">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-teal-600 to-sky-700 text-white shadow-md">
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

      {/* Conversation History Stream */}
      <div className="space-y-8" aria-live="polite">
        {history.map((turn) => (
          <motion.div
            key={turn.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 border-b pb-8 last:border-b-0 last:pb-0"
          >
            {/* User Message Bubble */}
            <div className="flex justify-end">
              <div className="flex max-w-xl items-center gap-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-sky-700 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm">
                <div>
                  <p>{turn.question}</p>
                  <p className="mt-0.5 text-[10px] text-white/90">
                    {turn.locationName} · {formatTimestamp(turn.askedAt)}
                  </p>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>

            {/* Error State with One-Click Retry */}
            {turn.error && (
              <Card className="border-red-300 bg-red-50/75 dark:border-red-800 dark:bg-red-950/30">
                <CardContent className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2.5 text-xs text-red-900 dark:text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                    <div>
                      <p className="font-bold">Could not generate assistant response</p>
                      <p className="mt-0.5">{turn.error}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={loading}
                    onClick={() => void handleAsk(turn.question, turn.id)}
                    className="shrink-0 bg-card"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry Question
                  </Button>
                </CardContent>
              </Card>
            )}

            {turn.response && (
              <AssistantResponseCard
                question={turn.question}
                locationName={turn.locationName}
                response={turn.response}
              />
            )}
          </motion.div>
        ))}

        {/* Typing / Thinking Indicator for Active Turn */}
        {loading && pendingQuestion && (
          <div className="space-y-3" role="status" aria-label="BreatheWise AI is generating advice">
            <div className="flex justify-end">
              <div className="flex max-w-xl items-center gap-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-sky-700 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm">
                <span>{pendingQuestion}</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <Card className="border-purple-200 bg-gradient-to-r from-emerald-50/70 via-sky-50/70 to-purple-50/70 dark:border-purple-900/60 dark:from-emerald-950/30 dark:via-sky-950/30 dark:to-purple-950/30">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-sky-700 to-purple-700 text-white shadow-sm">
                  <Sparkles className="h-5 w-5 animate-pulse" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-foreground">
                      BreatheWise AI is typing...
                    </p>
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <motion.span
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                        className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                      />
                      <motion.span
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                        className="h-1.5 w-1.5 rounded-full bg-sky-600"
                      />
                      <motion.span
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                        className="h-1.5 w-1.5 rounded-full bg-purple-600"
                      />
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Evaluating US AQI, pollutant drivers, and hourly forecast for{' '}
                    {selectedLocation.name}...
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
