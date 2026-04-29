import React from 'react';
import { DashboardProvider } from './context/DashboardContext';
import { useDashboardContext } from './hooks/useDashboardContext';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { GoogleSheetStatusBar } from './components/GoogleSheetPanel';
import { FilterBar } from './components/FilterBar';
import { KPICards } from './components/KPICards';
import { PageTable } from './components/PageTable';
import { SessionsByCategory } from './components/charts/SessionsByCategory';
import { BounceRateChart } from './components/charts/BounceRateChart';
import { TopPagesChart } from './components/charts/TopPagesChart';
import { CoverageDonut } from './components/charts/CoverageDonut';
import { WeeklyTrendChart } from './components/charts/WeeklyTrendChart';
import { DateComparisonTable } from './components/DateComparisonTable';

function Dashboard() {
  const { sheets, isLoading, error, clearError } = useDashboardContext();
  const hasData = sheets.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Loading bar */}
      {isLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-indigo-100">
          <div className="h-full bg-indigo-500 animate-pulse" style={{ width: '60%' }} />
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 pt-3">
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-start gap-3">
            <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <p className="text-sm text-red-700 flex-1">{error}</p>
            <button onClick={clearError} className="text-red-400 hover:text-red-600 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {!hasData ? (
        <EmptyState />
      ) : (
        <>
          <GoogleSheetStatusBar />
          <FilterBar />

          <main className="max-w-7xl mx-auto px-4 py-5 space-y-5">
            {/* KPI Cards */}
            <KPICards />

            {/* Charts 2×2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SessionsByCategory />
              <BounceRateChart />
              <TopPagesChart />
              <CoverageDonut />
            </div>

            {/* Week-over-week trend */}
            <WeeklyTrendChart />

            {/* Date-by-date comparison table */}
            <DateComparisonTable />

            {/* Page Table */}
            <PageTable />
          </main>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <Dashboard />
    </DashboardProvider>
  );
}
