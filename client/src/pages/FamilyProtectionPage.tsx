import { Baby, CheckCircle2, Info, ShieldCheck, User, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function FamilyProtectionPage() {
  const { airQuality, selectedLocation } = useApp();
  const usAqi = airQuality?.current.usAqi;
  const isElevated = typeof usAqi === 'number' && usAqi > 100;
  const isSevere = typeof usAqi === 'number' && usAqi > 150;

  const groups = [
    {
      title: 'Children',
      icon: Baby,
      cardTint:
        'border-sky-200/80 bg-gradient-to-br from-sky-50/75 via-white to-emerald-50/35 dark:border-sky-900/60 dark:from-sky-950/30 dark:via-card dark:to-emerald-950/20',
      iconTint: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white',
      sectionTitleColor: 'text-sky-700 dark:text-sky-300',
      badge: isElevated ? 'Limit Outdoor Play' : 'Normal Play With Checks',
      badgeVariant: (isElevated ? 'warning' : 'success') as 'warning' | 'success',
      outdoor: isSevere
        ? 'Move playground time and sports practice indoors today; children breathe faster per body weight during active play.'
        : isElevated
          ? 'Shorten vigorous outdoor games and avoid play areas right next to busy streets.'
          : 'Great conditions for outdoor play; prefer parks set back from main traffic lanes.',
      indoor:
        'Keep bedroom doors closed when running HEPA filtration, use damp mopping on playroom floors, and never burn incense or mosquito coils nearby.',
      planning:
        'Schedule school commutes along lower-traffic streets where possible and pack a clean well-fitting mask on high-smog mornings.',
      awareness:
        'Teach kids to check the daily BreatheWise color and label so clean-air habits become second nature.',
    },
    {
      title: 'Adults',
      icon: User,
      cardTint:
        'border-emerald-200/80 bg-gradient-to-br from-emerald-50/75 via-white to-teal-50/35 dark:border-emerald-900/60 dark:from-emerald-950/30 dark:via-card dark:to-teal-950/20',
      iconTint: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white',
      sectionTitleColor: 'text-emerald-700 dark:text-emerald-300',
      badge: isSevere ? 'Shift Workouts Indoors' : 'Smart Commute Focus',
      badgeVariant: (isSevere ? 'danger' : 'default') as 'danger' | 'default',
      outdoor: isSevere
        ? 'Swap outdoor runs or brisk cycling for indoor strength, yoga, or treadmill sessions.'
        : 'Time runs or brisk walks for the lowest forecast US AQI window and choose low-traffic paths.',
      indoor:
        'Switch on kitchen exhaust hoods before cooking, seal drafty street-facing windows during smog alerts, and keep workspaces dust-free.',
      planning:
        'Batch errands, use carpooling or enclosed public transit, and keep cabin air on recirculate during congested drives.',
      awareness:
        'Combine personal exposure protection with low-emission choices like turning off idling engines and avoiding open waste burning.',
    },
    {
      title: 'Senior Citizens',
      icon: Users,
      cardTint:
        'border-purple-200/80 bg-gradient-to-br from-purple-50/75 via-white to-orange-50/35 dark:border-purple-900/60 dark:from-purple-950/30 dark:via-card dark:to-orange-950/20',
      iconTint: 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white',
      sectionTitleColor: 'text-purple-700 dark:text-purple-300',
      badge: isElevated ? 'Prioritize Indoor Air' : 'Gentle Outdoor Timing',
      badgeVariant: (isElevated ? 'warning' : 'success') as 'warning' | 'success',
      outdoor: isElevated
        ? 'Avoid early-morning and late-evening walks when winter temperature inversions trap smog near ground level.'
        : 'Enjoy gentle walks during calmer mid-day hours while avoiding dusty construction zones.',
      indoor:
        'Maintain steady indoor air quality with a quiet true-HEPA purifier in sleeping areas and avoid aerosol sprays or smoke.',
      planning:
        'Coordinate outdoor errands or appointments during the cleanest 2-hour forecast window and keep hydration steady.',
      awareness:
        'Monitor hourly US AQI changes daily rather than relying solely on visual haze—fine PM2.5 can be elevated even on bright mornings.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Badge className="border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
          Household Readiness
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          Family Protection Mode
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Age-aware educational precautions for {selectedLocation.name} (Current US AQI:{' '}
          {usAqi ?? 'Unavailable'}).
        </p>
      </div>

      {/* Prominent Educational Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50/80 via-orange-50/50 to-white p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-800 dark:from-amber-950/40 dark:via-orange-950/25 dark:to-card dark:text-amber-200"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p>
          <strong>Educational Disclaimer:</strong> BreatheWise AI provides general
          environmental and lifestyle education based on US AQI standards. It does{' '}
          <strong>not</strong> diagnose health conditions, guarantee protection from pollution,
          or replace professional medical advice. Anyone with respiratory or cardiovascular
          symptoms should consult a qualified clinician.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {groups.map((grp) => {
          const Icon = grp.icon;
          return (
            <Card key={grp.title} className={`flex flex-col ${grp.cardTint}`}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${grp.iconTint}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle className="text-lg font-bold">{grp.title}</CardTitle>
                  </div>
                  <Badge variant={grp.badgeVariant}>{grp.badge}</Badge>
                </div>
                <CardDescription>Daily protection checklist</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4 text-sm">
                <div className="rounded-xl border bg-card/75 p-3">
                  <p
                    className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${grp.sectionTitleColor}`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Outdoor Precautions</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {grp.outdoor}
                  </p>
                </div>

                <div className="rounded-xl border bg-card/75 p-3">
                  <p
                    className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${grp.sectionTitleColor}`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Indoor Protection</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {grp.indoor}
                  </p>
                </div>

                <div className="rounded-xl border bg-card/75 p-3">
                  <p className={`text-xs font-bold uppercase tracking-wider ${grp.sectionTitleColor}`}>
                    Daily Planning
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {grp.planning}
                  </p>
                </div>

                <div className="rounded-xl border bg-card/75 p-3">
                  <p className={`text-xs font-bold uppercase tracking-wider ${grp.sectionTitleColor}`}>
                    Pollution Awareness
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {grp.awareness}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
