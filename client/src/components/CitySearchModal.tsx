import { useEffect, useState } from 'react';
import { Globe2, Loader2, MapPin, Search, Star, X } from 'lucide-react';
import { searchCitiesApi } from '@/services/api';
import type { CityLocation, SavedLocation } from '@/types';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';

interface CitySearchModalProps {
  open: boolean;
  onClose: () => void;
  onCitySelected?: () => void;
}

export function CitySearchModal({ open, onClose, onCitySelected }: CitySearchModalProps) {
  const { selectedLocation, selectLocation, favorites, toggleFavorite } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await searchCitiesApi(trimmed);
        setResults(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to search cities.');
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const isSaved = (lat: number, lon: number) =>
    favorites.some(
      (f) => Math.abs(f.latitude - lat) < 0.01 && Math.abs(f.longitude - lon) < 0.01,
    );

  const handleChoose = (loc: SavedLocation) => {
    selectLocation(loc);
    setQuery('');
    onCitySelected?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 p-4 pt-16 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-search-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-elevated">
        <div className="flex items-center justify-between gap-3 border-b bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-purple-500/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-sky-500 text-white">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="city-search-title" className="text-base font-bold">
                Search Your City
              </h2>
              <p className="text-xs text-muted-foreground">
                Powered by Open-Meteo Geocoding API — select a city for live US AQI.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close city search">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600 dark:text-sky-400"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a city (e.g., Kolkata, Delhi, London, Tokyo)..."
              aria-label="City name"
              className="w-full rounded-xl border bg-background py-2.5 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {loading && (
              <Loader2
                className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary"
                aria-label="Searching cities"
              />
            )}
          </div>

          {error && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          {results.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Search Suggestions
              </p>
              <ul className="max-h-60 space-y-1.5 overflow-y-auto">
                {results.map((city) => {
                  const loc: SavedLocation = {
                    name: city.name,
                    displayName: city.displayName,
                    latitude: city.latitude,
                    longitude: city.longitude,
                    admin1: city.admin1,
                    country: city.country,
                  };
                  const saved = isSaved(city.latitude, city.longitude);
                  return (
                    <li
                      key={city.id}
                      className="flex items-center justify-between gap-2 rounded-xl border bg-background/70 p-2.5 transition hover:border-sky-300 hover:bg-sky-50/50 dark:hover:border-sky-800 dark:hover:bg-sky-950/30"
                    >
                      <button
                        type="button"
                        onClick={() => handleChoose(loc)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{city.displayName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            Lat {city.latitude.toFixed(2)}, Lon {city.longitude.toFixed(2)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(loc)}
                        aria-label={
                          saved
                            ? `Remove ${city.name} from favorites`
                            : `Save ${city.name} to favorites`
                        }
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-amber-950/40"
                      >
                        <Star
                          className={`h-4 w-4 ${saved ? 'fill-amber-400 text-amber-500' : ''}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {query.trim().length >= 2 && !loading && !error && results.length === 0 && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              No matching cities found for &ldquo;{query.trim()}&rdquo;. Try another spelling.
            </p>
          )}

          {favorites.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Saved Cities
              </p>
              <div className="flex flex-wrap gap-2">
                {favorites.map((fav) => {
                  const active =
                    Math.abs(fav.latitude - selectedLocation.latitude) < 0.01 &&
                    Math.abs(fav.longitude - selectedLocation.longitude) < 0.01;
                  return (
                    <button
                      key={`${fav.latitude}-${fav.longitude}`}
                      type="button"
                      onClick={() => handleChoose(fav)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-transparent bg-gradient-to-r from-emerald-600 to-sky-500 text-white shadow-xs'
                          : 'bg-background text-foreground hover:border-sky-300 hover:bg-sky-50/70 dark:hover:bg-sky-950/40'
                      }`}
                    >
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      <span>{fav.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
