import { Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-500 text-white shadow-sm ring-1 ring-white/25">
        <Wind className="h-5 w-5" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base font-extrabold tracking-tight text-foreground">
              BreatheWise
            </span>
            <span className="rounded-md bg-gradient-to-r from-emerald-600 to-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
              AI
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            Urban Air Intelligence
          </p>
        </div>
      )}
    </div>
  );
}
