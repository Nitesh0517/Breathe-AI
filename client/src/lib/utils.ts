import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatPollutantValue(value: number | null | undefined, unit = 'µg/m³'): string {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'Unavailable';
  }
  return `${value.toFixed(1)} ${unit}`;
}

export function formatTimestamp(isoString?: string): string {
  if (!isoString) return 'Unavailable';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatHourTick(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    hour12: true,
  });
}
