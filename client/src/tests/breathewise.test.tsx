import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { CitySearchModal } from '@/components/CitySearchModal';
import { DashboardPage } from '@/pages/DashboardPage';
import { PlannerPage } from '@/pages/PlannerPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { Route, Routes } from 'react-router-dom';
import { getUsAqiVisualMeta } from '@/utils/aqi';

const MOCK_AIR_QUALITY = {
  location: {
    name: 'Kolkata, West Bengal, India',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
  },
  aqiStandard: 'US AQI' as const,
  current: {
    time: '2026-11-28T01:00',
    usAqi: 158,
    pm25: 68.4,
    pm10: null,
    carbonMonoxide: 720,
    nitrogenDioxide: 42.1,
    sulphurDioxide: 12.0,
    ozone: 48.0,
  },
  hourly: [
    {
      time: '2026-11-28T01:00',
      usAqi: 158,
      pm25: 68.4,
      pm10: null,
      nitrogenDioxide: 42.1,
      sulphurDioxide: 12.0,
      ozone: 48.0,
    },
    {
      time: '2026-11-28T02:00',
      usAqi: 140,
      pm25: 55.0,
      pm10: null,
      nitrogenDioxide: 35.0,
      sulphurDioxide: 11.0,
      ozone: 45.0,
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

const MOCK_DECISION = {
  aqiStandard: 'US AQI' as const,
  riskLevel: 'unhealthy' as const,
  categoryLabel: 'Unhealthy',
  dominantPollutant: {
    name: 'PM2.5',
    value: 68.4,
    unit: 'µg/m³',
    explanation: 'Fine particles from combustion and winter inversion.',
  },
  bestOutdoorWindow: {
    available: true,
    windowLabel: '1:00 AM – 2:00 AM',
    averageUsAqi: 149,
    note: 'Re-check live conditions before heading out.',
  },
  dailySummary: 'US AQI in Kolkata is 158 (Unhealthy) with PM2.5 at 68.4 µg/m³.',
  ventilationGuidance: {
    shouldOpenWindows: false,
    headline: 'Keep street-facing windows closed',
    detail: 'Current US AQI is 158.',
  },
  mobilityGuidance: {
    headline: 'Use enclosed public transport',
    recommendation: 'Reduce roadside exertion during elevated PM2.5.',
    preferredTravelNote: 'Choose metro or AC buses.',
  },
  dailyPlan: [
    {
      id: 'morning-routine',
      timeOfDay: 'morning' as const,
      title: 'Indoor Morning Movement',
      action: 'Keep morning workouts indoors and check US AQI.',
      why: 'Morning inversions trap PM2.5 near ground level.',
      indoorAlternative: '20-minute indoor stretching.',
      category: 'indoor' as const,
    },
  ],
  disclaimer: 'Educational guidance only.',
};

function mockHealthyFetch() {
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.startsWith('/api/air-quality')) {
      return new Response(JSON.stringify(MOCK_AIR_QUALITY), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.startsWith('/api/decisions')) {
      return new Response(JSON.stringify(MOCK_DECISION), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.startsWith('/api/cities')) {
      return new Response(
        JSON.stringify({
          results: [
            {
              id: 1273294,
              name: 'Delhi',
              admin1: 'Delhi',
              country: 'India',
              latitude: 28.65,
              longitude: 77.23,
              displayName: 'Delhi, Delhi, India',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    if (url.startsWith('/api/assistant')) {
      return new Response(
        JSON.stringify({
          situationSummary: 'In Kolkata, US AQI is 158 (Unhealthy).',
          pollutionAnalysis: 'PM2.5 is 68.4 µg/m³; PM10 is unavailable.',
          recommendedActions: [
            { action: 'Move jogging indoors', reason: 'PM2.5 exceeds safe outdoor workout thresholds.' },
          ],
          indoorProtection: ['Keep street-facing windows closed and use kitchen exhaust.'],
          outdoorActivityGuidance: 'Avoid vigorous outdoor runs while US AQI is 158.',
          sustainableAlternatives: ['Choose metro or carpooling instead of solo car trips.'],
          environmentalImpactExplanation: 'Shared transit reduces local NO2 and PM emissions.',
          disclaimer: 'Educational only.',
          source: 'rule-based-fallback',
          generatedAt: '2026-11-28T01:05:00Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response(JSON.stringify({}), { status: 404 });
  }) as typeof fetch;
}

describe('BreatheWise AI Frontend Suite', () => {
  it('interprets US AQI visual categories with explicit labels', () => {
    expect(getUsAqiVisualMeta(25).label).toContain('Good');
    expect(getUsAqiVisualMeta(130).label).toContain('Sensitive Groups');
    expect(getUsAqiVisualMeta(175).label).toContain('Unhealthy');
    expect(getUsAqiVisualMeta(null).label).toBe('Unavailable');
  });

  it('displays live US AQI, critical alert banner, dual-axis forecast labels, and Unavailable pollutants', async () => {
    mockHealthyFetch();
    render(
      <MemoryRouter>
        <AppProvider>
          <DashboardPage />
        </AppProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('158')).toBeInTheDocument();
    });
    expect(screen.getByText('68.4 µg/m³')).toBeInTheDocument();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Critical Air Quality Alert/i)).toBeInTheDocument();
    expect(screen.getByText(/Left Axis: US AQI/i)).toBeInTheDocument();
    expect(screen.getByText(/Right Axis: PM2\.5/i)).toBeInTheDocument();
    expect(screen.getByText(/explicitly separated from Indian CPCB AQI/i)).toBeInTheDocument();
  });

  it('shows honest error state with Retry and Demo buttons when API fails', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Upstream timeout', canUseDemo: true }), {
        status: 504,
      }),
    );

    render(
      <MemoryRouter>
        <AppProvider>
          <DashboardPage />
        </AppProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Live Air Quality Data Temporarily Unavailable/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Retry Live API/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Load Demo Snapshot/i })).toBeInTheDocument();
  });

  it('supports city search and selection via CitySearchModal', async () => {
    mockHealthyFetch();
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <AppProvider>
          <CitySearchModal open={true} onClose={onClose} />
        </AppProvider>
      </MemoryRouter>,
    );

    const input = screen.getByPlaceholderText(/Type a city/i);
    await user.type(input, 'Delhi');

    await waitFor(() => {
      expect(screen.getByText('Delhi, Delhi, India')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Delhi, Delhi, India'));
    expect(onClose).toHaveBeenCalled();
  });

  it('allows marking a Daily Planner activity completed and shows why', async () => {
    mockHealthyFetch();
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AppProvider>
          <PlannerPage />
        </AppProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Indoor Morning Movement')).toBeInTheDocument();
    });
    expect(screen.getByText(/Morning inversions trap PM2.5/i)).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: /Mark Complete/i });
    await user.click(btn);
    expect(screen.getByRole('button', { name: /Completed/i })).toBeInTheDocument();
  });

  it('submits a question to AI Assistant and renders 7 structured sections', async () => {
    mockHealthyFetch();
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AppProvider>
          <AssistantPage />
        </AppProvider>
      </MemoryRouter>,
    );

    const quickPrompt = screen.getByRole('button', { name: 'Is it safe to go jogging today?' });
    await user.click(quickPrompt);

    await waitFor(() => {
      expect(screen.getByText(/In Kolkata, US AQI is 158/i)).toBeInTheDocument();
    });
    expect(screen.getByText('1. Situation Summary')).toBeInTheDocument();
    expect(screen.getByText('7. Environmental Impact Explanation')).toBeInTheDocument();
    expect(screen.getByText(/Rule-Based Decision Engine \(Fallback\)/i)).toBeInTheDocument();
  });

  it('saves Onboarding preferences locally and navigates to /dashboard', async () => {
    mockHealthyFetch();
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/onboarding']}>
        <AppProvider>
          <Routes>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /Senior/i }));
    await user.click(screen.getByRole('button', { name: 'Preferred travel: Cycling' }));
    await user.click(
      screen.getByRole('button', { name: /Save Preferences & Open Dashboard/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Tailored for senior · cycling/i)).toBeInTheDocument();
    });
  });

  it('maintains Assistant conversation history and supports Retry on error', async () => {
    let assistantCalls = 0;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/air-quality')) {
        return new Response(JSON.stringify(MOCK_AIR_QUALITY), { status: 200 });
      }
      if (url.startsWith('/api/decisions')) {
        return new Response(JSON.stringify(MOCK_DECISION), { status: 200 });
      }
      if (url.startsWith('/api/assistant')) {
        assistantCalls += 1;
        if (assistantCalls === 1) {
          return new Response(JSON.stringify({ error: 'Temporary AI outage' }), {
            status: 503,
          });
        }
        return new Response(
          JSON.stringify({
            situationSummary: 'Retry succeeded: US AQI is 158.',
            pollutionAnalysis: 'PM2.5 is 68.4 µg/m³.',
            recommendedActions: [{ action: 'Stay indoors', reason: 'Elevated PM2.5' }],
            indoorProtection: ['Close street-facing windows.'],
            outdoorActivityGuidance: 'Avoid jogging.',
            sustainableAlternatives: ['Use public transit.'],
            environmentalImpactExplanation: 'Lowers tailpipe emissions.',
            disclaimer: 'Educational only.',
            source: 'rule-based-fallback',
            generatedAt: '2026-11-28T02:00:00Z',
          }),
          { status: 200 },
        );
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <AssistantPage />
        </AppProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'What is PM2.5?' }));

    await waitFor(() => {
      expect(screen.getByText(/Could not generate assistant response/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Retry Question/i }));

    await waitFor(() => {
      expect(screen.getByText(/Retry succeeded: US AQI is 158/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Clear History \(1\)/i })).toBeInTheDocument();
  });
});
