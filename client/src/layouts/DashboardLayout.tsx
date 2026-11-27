import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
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
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/planner', label: 'Daily Planner', icon: CalendarCheck2 },
  { to: '/indoor-guide', label: 'Indoor Air Guide', icon: Home },
  { to: '/mobility', label: 'Green Mobility', icon: CarFront },
  { to: '/family', label: 'Family Protection', icon: ShieldCheck },
  { to: '/impact', label: 'Impact Tracker', icon: Activity },
  { to: '/onboarding', label: 'Profile & Setup', icon: SlidersHorizontal },
];

export function DashboardLayout() {
  const {
    theme,
    toggleTheme,
    selectedLocation,
    airQuality,
  } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const aqiMeta = getUsAqiVisualMeta(airQuality?.current.usAqi);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card lg:flex"
        aria-label="Primary navigation"
      >
        <div className="flex h-16 items-center border-b px-5">
          <NavLink to="/" className="focus-visible:rounded-lg">
            <Logo />
          </NavLink>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <div className="rounded-xl border bg-background p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Active Monitoring
            </p>
            <p className="mt-1 truncate text-sm font-semibold">{selectedLocation.name}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">US AQI</span>
              <Badge className={aqiMeta.badgeClass}>
                {airQuality?.current.usAqi ?? '—'}
              </Badge>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-card shadow-elevated">
            <div className="flex h-16 items-center justify-between border-b px-4">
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
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-card/90 px-4 backdrop-blur-md sm:px-6">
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
              className="inline-flex items-center gap-2 rounded-xl border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-primary/50 hover:bg-muted/50"
              aria-label="Search or change city"
            >
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="max-w-[150px] truncate sm:max-w-[240px]">
                {selectedLocation.displayName}
              </span>
              <Search className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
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
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      <CitySearchModal open={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </div>
  );
}
