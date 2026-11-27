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

const AGE_GROUPS: Array<{ value: AgeGroup; label: string; note: string }> = [
  { value: 'child', label: 'Child', note: 'Extra sensitivity to elevated PM2.5 & play timing' },
  { value: 'adult', label: 'Adult', note: 'Balanced commute, exercise & household planning' },
  { value: 'senior', label: 'Senior', note: 'Conservative outdoor thresholds & indoor filtration' },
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
        <Badge>Quick Setup</Badge>
        <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Personalize Your Air Quality Guidance
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          BreatheWise AI adapts daily routines, commuting advice, and AI responses to your
          routine. Preferences are stored locally on your device.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-xs text-foreground">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <strong>Privacy First:</strong> BreatheWise AI never asks for medical history,
          diagnoses, or sensitive personal data. We never detect your exact GPS location without
          your explicit selection.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Location */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Selected City</CardTitle>
            <CardDescription>
              Default demonstration city is Kolkata, West Bengal. Search any city worldwide.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">{selectedLocation.displayName}</p>
                <p className="text-xs text-muted-foreground">
                  Lat {selectedLocation.latitude.toFixed(2)}, Lon{' '}
                  {selectedLocation.longitude.toFixed(2)}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={() => setCityModalOpen(true)}>
              <Search className="h-4 w-4" aria-hidden="true" />
              Change City
            </Button>
          </CardContent>
        </Card>

        {/* 2. Age Group */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Primary Age Group</CardTitle>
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
                    selected
                      ? 'border-primary bg-primary/10 ring-1 ring-primary'
                      : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{item.label}</span>
                    {selected && <Check className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 3. Lifestyle */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">3. Daily Lifestyle</CardTitle>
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
                      ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                      : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 4. Main Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">4. Main Daily Activities</CardTitle>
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background text-foreground hover:bg-muted'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 5. Main Concerns */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">5. Top Priorities</CardTitle>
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background text-foreground hover:bg-muted'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 6. Preferred Travel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">6. Preferred Travel Method</CardTitle>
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
                      ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                      : 'bg-background hover:bg-muted/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Save Preferences &amp; Open Dashboard
          </Button>
        </div>
      </form>

      <CitySearchModal open={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </div>
  );
}
