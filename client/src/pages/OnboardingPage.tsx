import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, MapPin, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CitySearchModal } from '@/components/CitySearchModal';
import { useApp } from '@/context/AppContext';
import type {
  ActivityType,
  AgeGroup,
  ConcernType,
  Lifestyle,
  TravelMethod,
} from '@/types';

const AGE_GROUPS: Array<{ value: AgeGroup; label: string; note: string; accent: string }> = [
  {
    value: 'child',
    label: 'Child',
    note: 'Extra sensitivity to elevated PM2.5 & play timing',
    accent: 'border-sky-400 bg-sky-50/80 ring-1 ring-sky-400 dark:bg-sky-950/40',
  },
  {
    value: 'adult',
    label: 'Adult',
    note: 'Balanced commute, exercise & household planning',
    accent: 'border-emerald-400 bg-emerald-50/80 ring-1 ring-emerald-400 dark:bg-emerald-950/40',
  },
  {
    value: 'senior',
    label: 'Senior',
    note: 'Conservative outdoor thresholds & indoor filtration',
    accent: 'border-purple-400 bg-purple-50/80 ring-1 ring-purple-400 dark:bg-purple-950/40',
  },
];

const LIFESTYLES: Array<{ value: Lifestyle; label: string }> = [
  { value: 'student', label: 'Student' },
  { value: 'working_professional', label: 'Working professional' },
  { value: 'outdoor_worker', label: 'Outdoor worker' },
  { value: 'homemaker', label: 'Homemaker' },
];

const ACTIVITIES: Array<{ value: ActivityType; label: string }> = [
  { value: 'outdoor_exercise', label: 'Outdoor exercise' },
  { value: 'walking', label: 'Walking' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'commuting', label: 'Commuting' },
  { value: 'indoor_work', label: 'Indoor work' },
];

const CONCERNS: Array<{ value: ConcernType; label: string }> = [
  { value: 'outdoor_pollution', label: 'Outdoor pollution' },
  { value: 'indoor_pollution', label: 'Indoor pollution' },
  { value: 'family_protection', label: 'Family protection' },
  { value: 'sustainable_lifestyle', label: 'Sustainable lifestyle' },
];

const TRAVEL_METHODS: Array<{ value: TravelMethod; label: string }> = [
  { value: 'public_transport', label: 'Public transport' },
  { value: 'walking', label: 'Walking' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'carpooling', label: 'Carpooling' },
  { value: 'electric_mobility', label: 'Electric mobility' },
  { value: 'private_vehicle', label: 'Private vehicle' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { userProfile, updateProfile, selectedLocation, pushToast } = useApp();
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const [ageGroup, setAgeGroup] = useState<AgeGroup>(userProfile.ageGroup);
  const [lifestyle, setLifestyle] = useState<Lifestyle>(userProfile.lifestyle);
  const [activities, setActivities] = useState<ActivityType[]>(userProfile.activities);
  const [concerns, setConcerns] = useState<ConcernType[]>(userProfile.concerns);
  const [preferredTravel, setPreferredTravel] = useState<TravelMethod>(
    userProfile.preferredTravel,
  );

  const toggleActivity = (val: ActivityType) => {
    setActivities((prev) =>
      prev.includes(val) ? (prev.length > 1 ? prev.filter((a) => a !== val) : prev) : [...prev, val],
    );
  };

  const toggleConcern = (val: ConcernType) => {
    setConcerns((prev) =>
      prev.includes(val) ? (prev.length > 1 ? prev.filter((c) => c !== val) : prev) : [...prev, val],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      locationName: selectedLocation.displayName,
      ageGroup,
      lifestyle,
      activities,
      concerns,
      preferredTravel,
      onboardingCompleted: true,
    });
    pushToast({
      title: 'Personalization saved locally',
      description: 'Your dashboard, daily planner, and AI assistant now reflect your preferences.',
      variant: 'success',
    });
    navigate('/dashboard');
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          Quick Setup
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          Personalize Your Air Quality Guidance
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          BreatheWise AI adapts daily routines, commuting advice, and AI responses to your
          routine. Preferences are stored locally on your device.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/75 via-sky-50/50 to-white p-4 text-xs text-foreground dark:border-emerald-900/60 dark:from-emerald-950/35 dark:via-sky-950/25 dark:to-card">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <p>
          <strong>Privacy First:</strong> BreatheWise AI never asks for medical history,
          diagnoses, or sensitive personal data. We never detect your exact GPS location without
          your explicit selection.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Location */}
        <Card className="border-sky-200/80 dark:border-sky-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">1. Selected City</CardTitle>
            <CardDescription>
              Default demonstration city is Kolkata, West Bengal. Search any city worldwide.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-300">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">{selectedLocation.displayName}</p>
                <p className="text-xs text-muted-foreground">
                  Lat {selectedLocation.latitude.toFixed(2)}, Lon{' '}
                  {selectedLocation.longitude.toFixed(2)}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={() => setCityModalOpen(true)}>
              <Search className="h-4 w-4 text-sky-600" aria-hidden="true" />
              Change City
            </Button>
          </CardContent>
        </Card>

        {/* 2. Age Group */}
        <Card className="border-purple-200/80 dark:border-purple-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">2. Primary Age Group</CardTitle>
            <CardDescription>Helps calibrate outdoor exertion sensitivity.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {AGE_GROUPS.map((item) => {
              const selected = ageGroup === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setAgeGroup(item.value)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected ? item.accent : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{item.label}</span>
                    {selected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 3. Lifestyle */}
        <Card className="border-emerald-200/80 dark:border-emerald-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">3. Daily Lifestyle</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LIFESTYLES.map((item) => {
              const selected = lifestyle === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setLifestyle(item.value)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    selected
                      ? 'border-emerald-400 bg-emerald-50/80 text-emerald-900 ring-1 ring-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />}
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 4. Main Activities */}
        <Card className="border-sky-200/80 dark:border-sky-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">4. Main Daily Activities</CardTitle>
            <CardDescription>Select all that apply.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            {ACTIVITIES.map((item) => {
              const selected = activities.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => toggleActivity(item.value)}
                  aria-pressed={selected}
                  aria-label={`Activity: ${item.label}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-transparent bg-gradient-to-r from-emerald-700 to-sky-700 text-white shadow-xs'
                      : 'bg-background text-foreground hover:bg-muted'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 5. Main Concerns */}
        <Card className="border-orange-200/80 dark:border-orange-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">5. Top Priorities</CardTitle>
            <CardDescription>Select all that matter to your household.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            {CONCERNS.map((item) => {
              const selected = concerns.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => toggleConcern(item.value)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-transparent bg-gradient-to-r from-purple-700 to-sky-700 text-white shadow-xs'
                      : 'bg-background text-foreground hover:bg-muted'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 6. Preferred Travel */}
        <Card className="border-teal-200/80 dark:border-teal-900/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">6. Preferred Travel Method</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TRAVEL_METHODS.map((item) => {
              const selected = preferredTravel === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setPreferredTravel(item.value)}
                  aria-pressed={selected}
                  aria-label={`Preferred travel: ${item.label}`}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    selected
                      ? 'border-sky-400 bg-sky-50/80 text-sky-900 ring-1 ring-sky-400 dark:bg-sky-950/50 dark:text-sky-200'
                      : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check className="h-4 w-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />}
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            className="bg-gradient-to-r from-emerald-700 via-teal-700 to-sky-700 text-white shadow-md hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Save Preferences &amp; Open Dashboard
          </Button>
        </div>
      </form>

      <CitySearchModal open={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </div>
  );
}
