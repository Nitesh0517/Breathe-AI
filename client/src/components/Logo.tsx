import { Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Wind className="h-5 w-5" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-display text-base font-bold tracking-tight text-foreground">
            BreatheWise
          </span>
          <span className="ml-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
            AI
          </span>
          <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            Urban Air Intelligence
          </p>
        </div>
      )}
    </div>
  );
}
