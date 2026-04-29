import React, { useState } from 'react';
import { useDashboardContext } from '../hooks/useDashboardContext';
import { categoryColor } from '../utils/colors';

type Metric = 'sessions' | 'bounceRate' | 'avgTime';

function formatTime(secs: number): string {
  if (!secs) return '—';
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function shortLabel(label: string): string {
  if (!label) return '';
  const parts = label.split(/[-–]/);
  return parts[parts.length - 1].trim();
}

function Delta({ curr, prev, metric }: { curr: number; prev: number; metric: Metric }) {
  if (!prev) return <span className="text-gray-300">—</span>;
  const isGoodUp = metric !== 'bounceRate';
  const pct = ((curr - prev) / prev) * 100;
  const good = isGoodUp ? pct > 0 : pct < 0;
  const color = Math.abs(pct) < 1 ? 'text-gray-400' : good ? 'text-emerald-600' : 'text-red-500';
  return (
    <span className={`text-[10px] ${color}`}>
      {pct > 0 ? '↑' : '↓'}{Math.abs(pct).toFixed(0)}%
    </span>
  );
}

export function DateComparisonTable() {
  const { sheets, selectedCategories, selectedPriorities, searchQuery } = useDashboardContext();
  const [metric, setMetric] = useState<Metric>('sessions');
  const [collapsed, setCollapsed] = useState(false);

  if (sheets.length < 2) return null;

  // Get unique pages (by name) across all sheets
  const allPageNames = [...new Set(sheets.flatMap((s) => s.pages.map((p) => p.name)))];

  // Apply filters (use first sheet's category/priority data as reference)
  const refSheet = sheets[0];
  const refMap = new Map(refSheet.pages.map((p) => [p.name, p]));

  const filteredNames = allPageNames.filter((name) => {
    const ref = refMap.get(name);
    if (!ref) return true;
    if (selectedCategories.size > 0 && !selectedCategories.has(ref.category)) return false;
    if (selectedPriorities.size > 0 && !selectedPriorities.has(ref.priority)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!name.toLowerCase().includes(q) && !ref.owner.toLowerCase().includes(q) && !ref.category.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // For each sheet, build a lookup: pageName → metric value
  const sheetData = sheets.map((sheet) => {
    const map = new Map<string, { curr: number; prev: number }>();
    for (const p of sheet.pages) {
      const curr = metric === 'sessions' ? p.currPeriod.sessions : metric === 'bounceRate' ? p.currPeriod.bounceRate : p.currPeriod.avgTimeSec;
      const prev = metric === 'sessions' ? p.prevPeriod.sessions : metric === 'bounceRate' ? p.prevPeriod.bounceRate : p.prevPeriod.avgTimeSec;
      map.set(p.name, { curr, prev });
    }
    return { sheet, map };
  });

  const formatVal = (v: number) =>
    metric === 'sessions' ? (v ? v.toLocaleString() : '—') :
    metric === 'bounceRate' ? (v ? `${v.toFixed(1)}%` : '—') :
    formatTime(v);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className={`w-4 h-4 transition-transform ${collapsed ? '-rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <h3 className="text-sm font-semibold text-gray-800">Date-by-Date Comparison</h3>
          <span className="text-xs text-gray-400">({filteredNames.length} pages × {sheets.length} weeks)</span>
        </div>

        {/* Metric selector */}
        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
          {(['sessions', 'bounceRate', 'avgTime'] as Metric[]).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`px-2.5 py-1 font-medium transition-colors border-l border-gray-200 first:border-l-0 ${metric === m ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              {m === 'sessions' ? 'Sessions' : m === 'bounceRate' ? 'Bounce Rate' : 'Avg Time'}
            </button>
          ))}
        </div>
      </div>

      {!collapsed && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-3 py-2.5 text-left font-semibold text-gray-500 uppercase tracking-wide sticky left-0 bg-gray-50 z-10 min-w-[140px]">Page</th>
                <th className="px-3 py-2.5 text-left font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Category</th>
                {sheetData.map(({ sheet }) => (
                  <th key={sheet.name} className="px-3 py-2.5 text-center font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap min-w-[90px]">
                    <div>{shortLabel(sheet.currPeriodLabel)}</div>
                    <div className="font-normal normal-case text-[10px] text-gray-400">{sheet.name}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredNames.map((name) => {
                const ref = refMap.get(name);
                const catColor = ref ? categoryColor(ref.category) : '#888';

                // Find first non-zero value for sparkline context
                const values = sheetData.map(({ map }) => map.get(name)?.curr ?? 0);
                const maxVal = Math.max(...values, 1);

                return (
                  <tr key={name} className="hover:bg-gray-50 transition-colors">
                    {/* Page name */}
                    <td className="px-3 py-2.5 font-medium text-gray-900 sticky left-0 bg-white hover:bg-gray-50 z-10 max-w-[160px]">
                      <span className="truncate block" title={name}>{name}</span>
                    </td>

                    {/* Category */}
                    <td className="px-3 py-2.5">
                      {ref?.category ? (
                        <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap" style={{ backgroundColor: `${catColor}18`, color: catColor }}>
                          {ref.category}
                        </span>
                      ) : '—'}
                    </td>

                    {/* Value per week */}
                    {sheetData.map(({ sheet, map }, i) => {
                      const entry = map.get(name);
                      const curr = entry?.curr ?? 0;
                      const prev = entry?.prev ?? 0;
                      const prevWeekEntry = i > 0 ? sheetData[i - 1].map.get(name) : null;
                      const prevWeekCurr = prevWeekEntry?.curr ?? 0;

                      // Cell background heat: sessions only
                      const heat = metric === 'sessions' && maxVal > 0 ? curr / maxVal : 0;
                      const bgStyle = metric === 'sessions' && heat > 0
                        ? { backgroundColor: `rgba(55, 138, 221, ${heat * 0.15})` }
                        : {};

                      return (
                        <td key={sheet.name} className="px-3 py-2.5 text-center" style={bgStyle}>
                          <div className="font-semibold text-gray-900">{formatVal(curr)}</div>
                          {/* Delta vs same page previous week */}
                          {i > 0 && prevWeekCurr > 0 && (
                            <Delta curr={curr} prev={prevWeekCurr} metric={metric} />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
