import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CalendarCheck2,
  CarFront,
  CheckCircle2,
  Compass,
  Home,
  Leaf,
  MapPin,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CitySearchModal } from '@/components/CitySearchModal';
import { useApp } from '@/context/AppContext';
import { getUsAqiVisualMeta } from '@/utils/aqi';

const FEATURES = [
  {
    icon: Bot,
    title: 'Context-Aware AI Assistant',
    description:
      'Ask everyday questions about jogging, windows, or winter smog and get structured guidance grounded in live US AQI data.',
  },
  {
    icon: CalendarCheck2,
    title: 'Smart Daily Planner',
    description:
      'Morning, afternoon, and evening routines adapted to hourly pollutant forecasts—each explaining why it is suggested.',
  },
  {
    icon: Home,
    title: 'Indoor Air Playbook',
    description:
      'Evidence-based ventilation timing, HEPA guidance, and smoke reduction without misleading houseplant myths.',
  },
  {
    icon: CarFront,
    title: 'Green Mobility Advisor',
    description:
      'Compare transit, cycling, carpooling, and electric options with transparent assumptions and route guidance.',
  },
  {
    icon: ShieldCheck,
    title: 'Family Protection Mode',
    description:
      'Age-tailored educational precautions for children, working adults, and senior citizens during smog spikes.',
  },
  {
    icon: Leaf,
    title: 'Environmental Impact Tracker',
    description:
      'Track low-emission habits and transit choices with transparent calculation assumptions—never inflated claims.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Search Any City',
    description:
      'Select your city via Open-Meteo Geocoding (starting with Kolkata by default) to retrieve live US AQI and hourly pollutant projections.',
  },
  {
    step: '02',
    title: 'Share Daily Context',
    description:
      'Pick your age group, lifestyle, activities, and preferred commute—stored locally in your browser with zero medical data required.',
  },
  {
    step: '03',
    title: 'Act With Clarity',
    description:
      'Our Decision Engine and Gemini AI translate raw concentrations into clear routines, ventilation timing, and cleaner travel swaps.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme, selectedLocation, airQuality, decision } = useApp();
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const usAqi = airQuality?.current.usAqi ?? 162;
  const aqiMeta = getUsAqiVisualMeta(usAqi);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link to="/" className="min-w-0 focus-visible:rounded-lg">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-foreground">
              How It Works
            </a>
            <a href="#why-breathewise" className="hover:text-foreground">
              Why BreatheWise
            </a>
            <a href="#impact" className="hover:text-foreground">
              Impact
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => navigate('/onboarding')}
            >
              Personalize
            </Button>
            <Button size="sm" onClick={() => navigate('/dashboard')}>
              <span className="sm:hidden">Dashboard</span>
              <span className="hidden sm:inline">Explore Dashboard</span>
            </Button>
          </div>
        </div>
      </header>

      <main id="landing-main">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <Badge className="mb-4 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Breathe Smarter. Live Healthier. Build a Cleaner Tomorrow.</span>
              </Badge>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Know Your Air. Protect Your Tomorrow.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Traditional AQI dashboards stop at numbers. BreatheWise AI translates live
                urban pollution readings and winter smog forecasts into personalized daily
                routines, indoor protection steps, and low-emission travel choices.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => navigate('/onboarding')}>
                  Start Breathing Smarter
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setCityModalOpen(true)}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Search Your City
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => navigate('/dashboard')}
                >
                  Explore Dashboard
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  Real Open-Meteo Air Quality &amp; Geocoding APIs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  Explicit US AQI Standard
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  Privacy-first LocalStorage Profile
                </span>
              </div>
            </motion.div>

            {/* Animated Air Quality Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <Card className="overflow-hidden border shadow-elevated">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span className="text-sm font-semibold">{selectedLocation.name}</span>
                    </div>
                    <Badge variant="outline">
                      {airQuality?.isDemonstration ? 'Demo Preview' : 'Live Feed'}
                    </Badge>
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-2xl border bg-background p-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Current US AQI
                      </p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className={`font-display text-4xl font-extrabold ${aqiMeta.textClass}`}>
                          {airQuality?.current.usAqi ?? '—'}
                        </span>
                        <Badge className={aqiMeta.badgeClass}>
                          {airQuality?.interpretation.label ?? 'Monitoring'}
                        </Badge>
                      </div>
                    </div>

                    {/* Animated atmospheric pulse rings */}
                    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
                      <motion.span
                        animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0.1, 0.45] }}
                        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-full bg-primary/20"
                      />
                      <motion.span
                        animate={{ scale: [1, 1.18, 1], opacity: [0.6, 0.25, 0.6] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-2 rounded-full bg-accent/25"
                      />
                      <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Wind className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  {/* Animated hourly bars preview */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>12-Hour US AQI Curve</span>
                      <span>PM2.5: {airQuality?.current.pm25 ?? '—'} µg/m³</span>
                    </div>
                    <div className="flex h-20 items-end gap-1.5 rounded-xl border bg-background p-3">
                      {(airQuality?.hourly.slice(0, 12) ?? []).map((pt, idx) => {
                        const val = pt.usAqi ?? 60;
                        const heightPct = Math.min(100, Math.max(20, (val / 220) * 100));
                        const barMeta = getUsAqiVisualMeta(val);
                        return (
                          <motion.div
                            key={pt.time + idx}
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPct}%` }}
                            transition={{ duration: 0.4, delay: idx * 0.03 }}
                            className="flex-1 rounded-t-md"
                            style={{ backgroundColor: barMeta.barColor }}
                            title={`US AQI: ${val}`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border bg-primary/5 p-3.5">
                    <p className="text-xs font-semibold text-primary">
                      Actionable Decision Preview
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-foreground">
                      {decision?.dailyPlan[0]?.action ??
                        'Check live US AQI before outdoor exercise and prioritize indoor or low-traffic alternatives during winter smog peaks.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <Badge variant="secondary">Platform Capabilities</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                Everything families need to navigate urban smog
              </h2>
              <p className="mt-2 text-muted-foreground">
                Designed around daily decisions—from morning school runs to indoor ventilation
                and cleaner commuting.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title} className="hover:shadow-elevated">
                    <CardContent className="p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-base font-semibold">{feat.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {feat.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y bg-card py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <Badge variant="secondary">Workflow</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                How BreatheWise AI works
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="rounded-2xl border bg-background p-6">
                  <span className="font-display text-2xl font-extrabold text-primary">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why BreatheWise */}
        <section id="why-breathewise" className="py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Traditional AQI Dashboards
                </p>
                <h3 className="mt-2 text-xl font-bold">Numbers without everyday context</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>• Displays raw AQI scores without explaining which pollutant matters today.</li>
                  <li>• Leaves families guessing when to open windows or pause outdoor workouts.</li>
                  <li>• Often blurs US AQI and regional scales without clear attribution.</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-primary/40 bg-primary/5">
              <CardContent className="p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  BreatheWise AI Approach
                </p>
                <h3 className="mt-2 text-xl font-bold">From readings to resilient routines</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-foreground">
                  <li>• Pairs live US AQI &amp; hourly forecasts with a transparent Decision Engine.</li>
                  <li>• Explains why each morning, afternoon, and evening action is recommended.</li>
                  <li>• Connects personal protection directly to low-emission community habits.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Environmental Impact CTA */}
        <section id="impact" className="border-t bg-card py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <Badge variant="success">Clean-Air Community Action</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                Protect your household today while cutting tomorrow&rsquo;s emissions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every shift from solo driving to public transit, carpooling, or active travel
                reduces urban NO₂ and fine particulate buildup. Track your daily habits with
                transparent emission assumptions.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate('/onboarding')}>
                <Compass className="h-4 w-4" aria-hidden="true" />
                Start Breathing Smarter
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/dashboard')}>
                Open Live Dashboard
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-semibold text-foreground">
              BreatheWise AI — Urban Air Quality &amp; Lifestyle Assistant
            </p>
            <p className="mt-1">
              Educational guidance only; not medical advice. Air quality data attributed to
              Open-Meteo (CAMS Atmospheric Data) using US AQI.
            </p>
          </div>
          <div className="flex gap-4">
            <Link to="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link to="/assistant" className="hover:text-foreground">
              AI Assistant
            </Link>
            <Link to="/indoor-guide" className="hover:text-foreground">
              Indoor Guide
            </Link>
          </div>
        </div>
      </footer>

      <CitySearchModal
        open={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        onCitySelected={() => navigate('/dashboard')}
      />
    </div>
  );
}
