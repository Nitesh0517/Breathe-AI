import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bot,
  CalendarCheck2,
  CarFront,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CitySearchModal } from '@/components/CitySearchModal';
import { useApp } from '@/context/AppContext';
import { getUsAqiVisualMeta } from '@/utils/aqi';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    iconBg: 'bg-sky-100 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
  },
  {
    to: '/assistant',
    label: 'AI Assistant',
    icon: Bot,
    iconBg: 'bg-purple-100 text-purple-600 dark:bg-purple-950/70 dark:text-purple-400',
  },
  {
    to: '/planner',
    label: 'Daily Planner',
    icon: CalendarCheck2,
    iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
  },
  {
    to: '/indoor-guide',
    label: 'Indoor Air Guide',
    icon: Home,
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-400',
  },
  {
    to: '/mobility',
    label: 'Green Mobility',
    icon: CarFront,
    iconBg: 'bg-green-100 text-green-700 dark:bg-green-950/70 dark:text-green-400',
  },
  {
    to: '/family',
    label: 'Family Protection',
    icon: ShieldCheck,
    iconBg: 'bg-orange-100 text-orange-600 dark:bg-orange-950/70 dark:text-orange-400',
  },
  {
    to: '/impact',
    label: 'Impact Tracker',
    icon: Activity,
    iconBg: 'bg-violet-100 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
  },
  {
    to: '/onboarding',
    label: 'Profile & Setup',
    icon: SlidersHorizontal,
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400',
  },
];

export function DashboardLayout() {
  const { theme, toggleTheme, selectedLocation, airQuality } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const location = useLocation();

  const aqiMeta = getUsAqiVisualMeta(airQuality?.current.usAqi);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card/95 backdrop-blur-md lg:flex"
        aria-label="Primary navigation"
      >
        <div className="flex h-16 items-center border-b bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-purple-500/10 px-5">
          <NavLink to="/" className="focus-visible:rounded-lg">
            <Logo />
          </NavLink>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-sky-500 text-white shadow-sm'
                      : 'text-muted-foreground hover:translate-x-0.5 hover:bg-muted/80 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                        isActive ? 'bg-white/20 text-white' : item.iconBg,
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <div className="rounded-2xl border bg-gradient-to-br from-emerald-500/10 via-sky-500/10 to-purple-500/10 p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Active Monitoring
              </p>
              <Sparkles className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
            </div>
            <p className="mt-1 truncate text-sm font-semibold">{selectedLocation.name}</p>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">US AQI</span>
              <Badge className={aqiMeta.badgeClass}>
                {airQuality?.current.usAqi ?? '—'}
              </Badge>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-card shadow-elevated">
            <div className="flex h-16 items-center justify-between border-b bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-purple-500/10 px-4">
              <NavLink to="/" onClick={() => setMobileNavOpen(false)}>
                <Logo />
              </NavLink>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-gradient-to-r from-emerald-600 to-sky-500 text-white shadow-sm'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                            isActive ? 'bg-white/20 text-white' : item.iconBg,
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-card/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border bg-gradient-to-r from-sky-50/80 to-emerald-50/80 px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-primary/50 hover:shadow-xs dark:from-sky-950/40 dark:to-emerald-950/40"
              aria-label="Search or change city"
            >
              <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="max-w-[150px] truncate sm:max-w-[240px]">
                {selectedLocation.displayName}
              </span>
              <Search className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {airQuality?.isDemonstration && (
              <Badge variant="warning" className="hidden sm:inline-flex">
                Demo Mode
              </Badge>
            )}
            <Badge className={cn('hidden md:inline-flex', aqiMeta.badgeClass)}>
              US AQI {airQuality?.current.usAqi ?? '—'} · {airQuality?.interpretation.label ?? 'Loading'}
            </Badge>

            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-purple-600" />
              )}
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-auto max-w-6xl"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CitySearchModal open={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </div>
  );
}
