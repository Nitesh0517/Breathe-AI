import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  AirQualityPayload,
  DecisionEngineOutput,
  ImpactLogEntry,
  SavedLocation,
  ToastItem,
  UserProfile,
} from '@/types';
import {
  ApiClientError,
  fetchAirQualityApi,
  fetchDecisionPlanApi,
  fetchDemoAirQualityApi,
} from '@/services/api';
import { readStorage, writeStorage } from '@/lib/storage';
import { isSameLocation } from '@/lib/location';

const STORAGE_KEYS = {
  profile: 'breathewise_profile_v1',
  location: 'breathewise_selected_location_v1',
  favorites: 'breathewise_favorites_v1',
  completedTasks: 'breathewise_completed_tasks_v1',
  impactLogs: 'breathewise_impact_logs_v1',
  theme: 'breathewise_theme_v1',
};

export const DEFAULT_DEMO_LOCATION: SavedLocation = {
  name: 'Kolkata',
  displayName: 'Kolkata, West Bengal, India',
  latitude: 22.5726,
  longitude: 88.3639,
  admin1: 'West Bengal',
  country: 'India',
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  locationName: DEFAULT_DEMO_LOCATION.displayName,
  ageGroup: 'adult',
  lifestyle: 'working_professional',
  activities: ['walking', 'commuting'],
  concerns: ['outdoor_pollution', 'family_protection'],
  preferredTravel: 'public_transport',
  onboardingCompleted: false,
};

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  userProfile: UserProfile;
  updateProfile: (next: Partial<UserProfile>) => void;
  selectedLocation: SavedLocation;
  selectLocation: (loc: SavedLocation) => void;
  favorites: SavedLocation[];
  toggleFavorite: (loc: SavedLocation) => void;
  airQuality: AirQualityPayload | null;
  decision: DecisionEngineOutput | null;
  loadingAq: boolean;
  aqError: string | null;
  refreshAirQuality: (useDemo?: boolean, forceRefresh?: boolean) => Promise<void>;
  completedPlanIds: string[];
  togglePlanCompleted: (id: string, title: string) => void;
  impactLogs: ImpactLogEntry[];
  addImpactLog: (entry: Omit<ImpactLogEntry, 'id' | 'date'>) => void;
  clearImpactLogs: () => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    readStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light'),
  );
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE),
  );
  const [selectedLocation, setSelectedLocation] = useState<SavedLocation>(() =>
    readStorage<SavedLocation>(STORAGE_KEYS.location, DEFAULT_DEMO_LOCATION),
  );
  const [favorites, setFavorites] = useState<SavedLocation[]>(() =>
    readStorage<SavedLocation[]>(STORAGE_KEYS.favorites, [DEFAULT_DEMO_LOCATION]),
  );
  const [completedPlanIds, setCompletedPlanIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.completedTasks, []),
  );
  const [impactLogs, setImpactLogs] = useState<ImpactLogEntry[]>(() =>
    readStorage<ImpactLogEntry[]>(STORAGE_KEYS.impactLogs, []),
  );

  const [airQuality, setAirQuality] = useState<AirQualityPayload | null>(null);
  const [decision, setDecision] = useState<DecisionEngineOutput | null>(null);
  const [loadingAq, setLoadingAq] = useState<boolean>(true);
  const [aqError, setAqError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const aqRequestIdRef = useRef(0);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      const timer = setTimeout(() => {
        toastTimersRef.current.delete(id);
        dismissToast(id);
      }, 4200);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const updateProfile = useCallback((next: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const merged = { ...prev, ...next };
      writeStorage(STORAGE_KEYS.profile, merged);
      return merged;
    });
  }, []);

  const selectLocation = useCallback(
    (loc: SavedLocation) => {
      setSelectedLocation(loc);
      writeStorage(STORAGE_KEYS.location, loc);
      setUserProfile((prev) => {
        const updated = { ...prev, locationName: loc.displayName };
        writeStorage(STORAGE_KEYS.profile, updated);
        return updated;
      });
      pushToast({
        title: `Location updated to ${loc.name}`,
        description: 'Fetching live US AQI & hourly forecast.',
        variant: 'success',
      });
    },
    [pushToast],
  );

  const toggleFavorite = useCallback(
    (loc: SavedLocation) => {
      setFavorites((prev) => {
        const exists = prev.some((f) => isSameLocation(f, loc));
        const next = exists
          ? prev.filter((f) => !isSameLocation(f, loc))
          : [loc, ...prev].slice(0, 6);
        writeStorage(STORAGE_KEYS.favorites, next);
        pushToast({
          title: exists ? `Removed ${loc.name} from saved cities` : `Saved ${loc.name} to favorites`,
          variant: 'default',
        });
        return next;
      });
    },
    [pushToast],
  );

  const refreshAirQuality = useCallback(
    async (useDemo = false, forceRefresh = false) => {
      const requestId = ++aqRequestIdRef.current;
      setLoadingAq(true);
      setAqError(null);
      try {
        const aq = useDemo
          ? await fetchDemoAirQualityApi(selectedLocation.displayName)
          : await fetchAirQualityApi({
              latitude: selectedLocation.latitude,
              longitude: selectedLocation.longitude,
              name: selectedLocation.displayName,
              forceRefresh,
            });
        if (requestId === aqRequestIdRef.current) {
          setAirQuality(aq);
        }
      } catch (err) {
        if (requestId === aqRequestIdRef.current) {
          const msg =
            err instanceof ApiClientError
              ? err.message
              : 'Unable to fetch air quality data.';
          setAqError(msg);
        }
      } finally {
        if (requestId === aqRequestIdRef.current) {
          setLoadingAq(false);
        }
      }
    },
    [selectedLocation],
  );

  useEffect(() => {
    void refreshAirQuality(false);
  }, [refreshAirQuality]);

  // Recompute Decision Engine plan whenever airQuality or userProfile changes
  useEffect(() => {
    let active = true;
    if (!airQuality) return;
    fetchDecisionPlanApi({ airQuality, userProfile })
      .then((res) => {
        if (active) setDecision(res);
      })
      .catch(() => {
        // Keep last valid decision if transient failure occurs
      });
    return () => {
      active = false;
    };
  }, [airQuality, userProfile]);

  const addImpactLog = useCallback((entry: Omit<ImpactLogEntry, 'id' | 'date'>) => {
    const item: ImpactLogEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString(),
    };
    setImpactLogs((prev) => {
      const next = [item, ...prev].slice(0, 100);
      writeStorage(STORAGE_KEYS.impactLogs, next);
      return next;
    });
  }, []);

  const clearImpactLogs = useCallback(() => {
    setImpactLogs([]);
    writeStorage(STORAGE_KEYS.impactLogs, []);
    pushToast({ title: 'Impact log cleared', variant: 'default' });
  }, [pushToast]);

  const togglePlanCompleted = useCallback(
    (id: string, title: string) => {
      setCompletedPlanIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
        writeStorage(STORAGE_KEYS.completedTasks, next);

        if (!exists) {
          addImpactLog({
            type: 'habit',
            label: `Completed daily routine: ${title}`,
            estimatedCo2AvoidedKg: null,
          });
          pushToast({
            title: 'Routine marked complete',
            description: title,
            variant: 'success',
          });
        }
        return next;
      });
    },
    [addImpactLog, pushToast],
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        userProfile,
        updateProfile,
        selectedLocation,
        selectLocation,
        favorites,
        toggleFavorite,
        airQuality,
        decision,
        loadingAq,
        aqError,
        refreshAirQuality,
        completedPlanIds,
        togglePlanCompleted,
        impactLogs,
        addImpactLog,
        clearImpactLogs,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
