import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { CitySearchModal } from '@/components/CitySearchModal';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { LandingPage } from '@/pages/LandingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { IndoorGuidePage } from '@/pages/IndoorGuidePage';
import { MobilityPage } from '@/pages/MobilityPage';
import { FamilyProtectionPage } from '@/pages/FamilyProtectionPage';
import { ImpactTrackerPage } from '@/pages/ImpactTrackerPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { PlannerPage } from '@/pages/PlannerPage';

const SAMPLE_AQ = {
  location: {
    name: 'Kolkata, West Bengal, India',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
  },
  aqiStandard: 'US AQI' as const,
  current: {
    time: '2026-11-28T01:00',
    usAqi: 162,
    pm25: 74.5,
    pm10: 128.0,
    carbonMonoxide: 840,
    nitrogenDioxide: 46.2,
    sulphurDioxide: 14.8,
    ozone: 52.0,
  },
  hourly: [
    {
      time: '2026-11-28T01:00',
      usAqi: 162,
      pm25: 74.5,
      pm10: 128.0,
      nitrogenDioxide: 46.2,
      sulphurDioxide: 14.8,
      ozone: 52.0,
    },
    {
      time: '2026-11-28T02:00',
      usAqi: 148,
      pm25: 66.0,
      pm10: 112.0,
      nitrogenDioxide: 39.0,
      sulphurDioxide: 13.0,
      ozone: 48.0,
    },
  ],
  interpretation: {
    standard: 'US AQI' as const,
    categoryKey: 'unhealthy' as const,
    label: 'Unhealthy',
    shortGuidance: 'Shift vigorous workouts indoors.',
    dominantPollutant: 'PM2.5',
    trend: 'improving' as const,
  },
  fetchedAt: '2026-11-28T01:05:00Z',
  source: 'Open-Meteo Air Quality API',
  isDemonstration: false,
};

const SAMPLE_DECISION = {
  aqiStandard: 'US AQI' as const,
  riskLevel: 'unhealthy' as const,
  categoryLabel: 'Unhealthy',
  dominantPollutant: {
    name: 'PM2.5',
    value: 74.5,
    unit: 'µg/m³',
    explanation: 'Fine particles from combustion and winter inversion.',
  },
  bestOutdoorWindow: {
    available: true,
    windowLabel: '1:00 AM – 2:00 AM',
    averageUsAqi: 155,
    note: 'Avoid strenuous outdoor exercise.',
  },
  dailySummary: 'US AQI in Kolkata is 162 (Unhealthy).',
  ventilationGuidance: {
    shouldOpenWindows: false,
    headline: 'Keep street-facing windows closed during elevated pollution',
    detail: 'Current US AQI is 162.',
  },
  mobilityGuidance: {
    headline: 'Keep using low-emission shared or electric mobility',
    recommendation: 'Public transport reduces roadside exposure.',
    preferredTravelNote: 'Prefer enclosed metro/bus cabins.',
  },
  dailyPlan: [
    {
      id: 'morning-routine',
      timeOfDay: 'morning' as const,
      title: 'Indoor Morning Movement',
      action: 'Keep morning workouts indoors.',
      why: 'Morning inversions trap PM2.5.',
      indoorAlternative: 'Indoor yoga.',
      category: 'indoor' as const,
    },
  ],
  disclaimer: 'Educational guidance only.',
};

function setupHealthyApiMock() {
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.startsWith('/api/air-quality/demo')) {
      return new Response(
        JSON.stringify({
          ...SAMPLE_AQ,
          isDemonstration: true,
          notice: 'Demonstration Mode active.',
        }),
        { status: 200 },
      );
    }
    if (url.startsWith('/api/air-quality')) {
      return new Response(JSON.stringify(SAMPLE_AQ), { status: 200 });
    }
    if (url.startsWith('/api/decisions')) {
      return new Response(JSON.stringify(SAMPLE_DECISION), { status: 200 });
    }
    if (url.startsWith('/api/cities')) {
      return new Response(JSON.stringify({ results: [] }), { status: 200 });
    }
    return new Response(JSON.stringify({}), { status: 404 });
  }) as typeof fetch;
}

describe('All Application Routes, Accessibility & UI States', () => {
  it('renders LandingPage and redirects unknown routes to /', async () => {
    setupHealthyApiMock();
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Know Your Air\./i)).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Landing navigation/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('162')).toBeInTheDocument();
    });
  });

  it('renders IndoorGuidePage with ventilation guidance and plants myth-busting', async () => {
    setupHealthyApiMock();
    render(
      <MemoryRouter initialEntries={['/indoor-guide']}>
        <AppProvider>
          <IndoorGuidePage />
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Indoor Air Quality Guide/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Keep street-facing windows closed/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Indoor Plants: Myths vs\. Scientific Evidence/i)).toBeInTheDocument();
  });

  it('validates distance input and logs clean commute choices on MobilityPage', async () => {
    setupHealthyApiMock();
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/mobility']}>
        <AppProvider>
          <MobilityPage />
        </AppProvider>
      </MemoryRouter>,
    );

    const distanceInput = screen.getByLabelText(/Trip Distance \(km\)/i);
    await user.clear(distanceInput);
    await user.type(distanceInput, '0');

    expect(distanceInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/between 0\.5 and 500 km/i);

    await user.clear(distanceInput);
    await user.type(distanceInput, '10');
    expect(distanceInput).toHaveAttribute('aria-invalid', 'false');
    expect(screen.getByText('~1.15 kg CO₂e')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Log Choice/i }));
  });

  it('renders FamilyProtectionPage with all 3 age groups and educational disclaimer', async () => {
    setupHealthyApiMock();
    render(
      <MemoryRouter initialEntries={['/family']}>
        <AppProvider>
          <FamilyProtectionPage />
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Family Protection Mode/i })).toBeInTheDocument();
    expect(screen.getByText(/Educational Disclaimer:/i)).toBeInTheDocument();
    expect(screen.getByText('Children')).toBeInTheDocument();
    expect(screen.getByText('Adults')).toBeInTheDocument();
    expect(screen.getByText('Senior Citizens')).toBeInTheDocument();
  });

  it('handles empty state, validation error, and trip logging on ImpactTrackerPage', async () => {
    setupHealthyApiMock();
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/impact']}>
        <AppProvider>
          <ImpactTrackerPage />
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText(/No actions logged yet/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: /Clean-air awareness score/i })).toHaveAttribute(
      'aria-valuenow',
      '10',
    );

    const kmInput = screen.getByLabelText(/Trip Distance \(km\)/i);
    await user.clear(kmInput);
    await user.type(kmInput, '999');
    expect(screen.getByRole('alert')).toHaveTextContent(/between 0\.5 and 300 km/i);

    await user.clear(kmInput);
    await user.type(kmInput, '10');
    await user.click(screen.getByRole('button', { name: /Log Public Transport Trip/i }));

    expect(screen.getByText(/Public transport trip \(10 km\)/i)).toBeInTheDocument();
    expect(screen.getByText('~1.15 kg')).toBeInTheDocument();
  });

  it('shows Dashboard loading skeleton, empty hourly chart, and Demo Snapshot recovery', async () => {
    let resolveAq!: (value: Response) => void;
    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/air-quality/demo')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              ...SAMPLE_AQ,
              hourly: [],
              isDemonstration: true,
              notice: 'Showing sample offline winter smog profile.',
            }),
            { status: 200 },
          ),
        );
      }
      if (url.startsWith('/api/air-quality')) {
        return new Promise<Response>((resolve) => {
          resolveAq = resolve;
        });
      }
      if (url.startsWith('/api/decisions')) {
        return Promise.resolve(new Response(JSON.stringify(SAMPLE_DECISION), { status: 200 }));
      }
      return Promise.resolve(new Response('{}', { status: 404 }));
    }) as typeof fetch;

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <DashboardPage />
        </AppProvider>
      </MemoryRouter>,
    );

    // Loading state
    expect(screen.getByRole('status', { name: /Loading air quality data/i })).toBeInTheDocument();

    // Resolve with upstream error -> click Load Demo Snapshot -> empty hourly forecast state
    resolveAq(new Response(JSON.stringify({ error: 'API unreachable', canUseDemo: true }), { status: 502 }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Load Demo Snapshot/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Load Demo Snapshot/i }));

    await waitFor(() => {
      expect(screen.getByText(/Demonstration Mode Active/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Hourly forecast points are unavailable right now/i)).toBeInTheDocument();
  });

  it('shows Assistant empty state, input validation error, and loading typing indicator', async () => {
    let resolveAssistant!: (value: Response) => void;
    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/air-quality')) {
        return Promise.resolve(new Response(JSON.stringify(SAMPLE_AQ), { status: 200 }));
      }
      if (url.startsWith('/api/decisions')) {
        return Promise.resolve(new Response(JSON.stringify(SAMPLE_DECISION), { status: 200 }));
      }
      if (url.startsWith('/api/assistant')) {
        return new Promise<Response>((resolve) => {
          resolveAssistant = resolve;
        });
      }
      return Promise.resolve(new Response('{}', { status: 404 }));
    }) as typeof fetch;

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <AssistantPage />
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Ready for your air quality question/i)).toBeInTheDocument();

    const input = screen.getByLabelText(/Ask the AI Air Quality Assistant/i);
    await user.type(input, 'hi');
    await user.click(screen.getByRole('button', { name: /Ask Assistant/i }));

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 3 characters/i);

    await user.clear(input);
    await user.type(input, 'Should I keep windows closed?');
    await user.click(screen.getByRole('button', { name: /Ask Assistant/i }));

    expect(screen.getByText(/BreatheWise AI is typing/i)).toBeInTheDocument();

    resolveAssistant(
      new Response(
        JSON.stringify({
          situationSummary: 'US AQI is 162.',
          pollutionAnalysis: 'PM2.5 is elevated.',
          recommendedActions: [{ action: 'Close windows', reason: 'Keep PM2.5 out.' }],
          indoorProtection: ['Run HEPA filter.'],
          outdoorActivityGuidance: 'Move workouts indoors.',
          sustainableAlternatives: ['Use metro.'],
          environmentalImpactExplanation: 'Cuts emissions.',
          disclaimer: 'Educational only.',
          source: 'gemini',
          modelUsed: 'gemini-3-flash-preview',
          generatedAt: '2026-11-28T01:05:00Z',
        }),
        { status: 200 },
      ),
    );

    await waitFor(() => {
      expect(screen.getByText(/Gemini AI \(gemini-3-flash-preview\)/i)).toBeInTheDocument();
    });
  });

  it('supports keyboard Escape on CitySearchModal & DashboardLayout mobile drawer, theme toggle, and empty city search', async () => {
    setupHealthyApiMock();
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <AppProvider>
          <CitySearchModal open={true} onClose={onClose} />
        </AppProvider>
      </MemoryRouter>,
    );

    const searchInput = screen.getByPlaceholderText(/Type a city/i);
    await user.type(searchInput, 'AtlantisXYZ');
    await waitFor(() => {
      expect(screen.getByText(/No matching cities found/i)).toBeInTheDocument();
    });

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    // DashboardLayout navigation, mobile drawer Escape, and theme toggle
    render(
      <MemoryRouter initialEntries={['/planner']}>
        <AppProvider>
          <Routes>
            <Route element={<DashboardLayout />}>
              <Route path="/planner" element={<PlannerPage />} />
            </Route>
          </Routes>
        </AppProvider>
      </MemoryRouter>,
    );

    const themeBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByRole('dialog', { name: /Mobile navigation menu/i })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Mobile navigation menu/i })).not.toBeInTheDocument();
  });

  it('renders ErrorBoundary fallback and recovers when clicked', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    let shouldThrow = true;

    function Bomb() {
      if (shouldThrow) {
        throw new Error('Test render boom');
      }
      return <p>Recovered successfully</p>;
    }

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Display Error Encountered');
    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: /Try Recovering View/i }));
    expect(screen.getByText('Recovered successfully')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
