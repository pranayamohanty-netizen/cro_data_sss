import React from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { useDashboardContext } from '../hooks/useDashboardContext';
import { categoryColor, PRIORITY_COLORS } from '../utils/colors';
import type { SortKey } from '../types';

function formatTime(secs: number): string {
  if (secs === 0) return '—';
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function SessionDelta({ curr, prev }: { curr: number; prev: number }) {
  if (prev === 0) return <span className="text-gray-400 text-xs">—</span>;
  const delta = ((curr - prev) / prev) * 100;
  const color = delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-red-500' : 'text-gray-400';
  return (
    <span className={`text-xs ${color}`}>
      {delta > 0 ? '↑' : delta < 0 ? '↓' : '→'}{Math.abs(delta).toFixed(0)}%
    </span>
  );
}

function BounceDelta({ curr, prev }: { curr: number; prev: number }) {
  if (prev === 0) return <span className="text-gray-400 text-xs">—</span>;
  const delta = curr - prev;
  // Bounce rate decrease is GOOD
  const color = delta < 0 ? 'text-emerald-600' : delta > 0 ? 'text-red-500' : 'text-gray-400';
  return (
    <span className={`text-xs ${color}`}>
      {delta > 0 ? '↑' : delta < 0 ? '↓' : '→'}{Math.abs(delta).toFixed(1)}pp
    </span>
  );
}

function SortIcon({ active, direction }: { active: boolean; direction: 'asc' | 'desc' }) {
  if (!active) return <span className="text-gray-300 ml-1">↕</span>;
  return <span className="text-indigo-600 ml-1">{direction === 'asc' ? '↑' : '↓'}</span>;
}

export function PageTable() {
  const { sortConfig, setSortConfig, currentPage, setCurrentPage } = useDashboardContext();
  const { pagedPages, totalPages, sortedPages, activeSheet } = useDashboard();

  if (!activeSheet || sortedPages.length === 0) return null;

  const handleSort = (key: SortKey) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'desc' ? 'asc' : 'desc',
    });
  };

  const th = (label: string, key: SortKey) => (
    <th
      key={key}
      onClick={() => handleSort(key)}
      className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-900 whitespace-nowrap select-none"
    >
      {label}<SortIcon active={sortConfig.key === key} direction={sortConfig.direction} />
    </th>
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">
          Page Performance — {activeSheet.currPeriodLabel}
        </h3>
        <span className="text-xs text-gray-400">{sortedPages.length} pages</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {th('Category', 'category')}
              {th('Page', 'name')}
              {th('Owner', 'owner')}
              {th('Priority', 'priority')}
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Primary CTA</th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Campaign</th>
              {th('Sessions', 'sessions')}
              {th('Avg Time', 'avgTime')}
              {th('Bounce Rate', 'bounceRate')}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {pagedPages.map((page, i) => {
              const catColor = categoryColor(page.category);
              const prioColor = PRIORITY_COLORS[page.priority] ?? '#888';
              return (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  {/* Category */}
                  <td className="px-3 py-3">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap"
                      style={{ backgroundColor: `${catColor}18`, color: catColor }}
                    >
                      {page.category || '—'}
                    </span>
                  </td>

                  {/* Page name */}
                  <td className="px-3 py-3 font-medium text-gray-900 max-w-[160px]">
                    <span className="truncate block" title={page.name}>{page.name}</span>
                  </td>

                  {/* Owner */}
                  <td className="px-3 py-3 text-gray-600 text-xs whitespace-nowrap">{page.owner || '—'}</td>

                  {/* Priority */}
                  <td className="px-3 py-3">
                    {page.priority ? (
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: `${prioColor}20`, color: prioColor }}
                      >
                        {page.priority}
                      </span>
                    ) : <span className="text-gray-300">—</span>}
                  </td>

                  {/* Primary CTA */}
                  <td className="px-3 py-3 text-gray-600 text-xs max-w-[120px]">
                    <span className="truncate block" title={page.primaryCTA}>{page.primaryCTA || '—'}</span>
                  </td>

                  {/* Campaign */}
                  <td className="px-3 py-3">
                    {page.campaignCoverage && page.campaignCoverage.toLowerCase() !== 'no' && page.campaignCoverage !== '' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-700 whitespace-nowrap">
                        {page.campaignCoverage.length > 18 ? page.campaignCoverage.slice(0, 16) + '…' : page.campaignCoverage}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">No</span>
                    )}
                  </td>

                  {/* Sessions */}
                  <td className="px-3 py-3">
                    <div className="font-semibold text-gray-900">{page.currPeriod.sessions.toLocaleString()}</div>
                    <SessionDelta curr={page.currPeriod.sessions} prev={page.prevPeriod.sessions} />
                  </td>

                  {/* Avg Time */}
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-800">{page.currPeriod.avgTimeRaw || '—'}</div>
                    <span className="text-xs text-gray-400">{formatTime(page.prevPeriod.avgTimeSec)} prev</span>
                  </td>

                  {/* Bounce Rate */}
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-800">
                      {page.currPeriod.bounceRate > 0 ? `${page.currPeriod.bounceRate.toFixed(1)}%` : '—'}
                    </div>
                    <BounceDelta curr={page.currPeriod.bounceRate} prev={page.prevPeriod.bounceRate} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Page {currentPage} of {totalPages} · {sortedPages.length} total
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 text-xs rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              ‹ Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => Math.abs(p - currentPage) <= 2)
              .map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 text-xs rounded border transition-colors ${p === currentPage ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                >
                  {p}
                </button>
              ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 text-xs rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Next ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
