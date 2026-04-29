import React, { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useDashboardContext } from '../../hooks/useDashboardContext';
import { categoryColor, PALETTE } from '../../utils/colors';

type Metric = 'sessions' | 'bounceRate' | 'avgTime';
type GroupBy = 'total' | 'category';

function formatTime(secs: number): string {
  if (secs === 0) return '0s';
  if (secs < 60) return `${Math.round(secs)}s`;
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

/** Shorten week label: "Jan 8 - Jan 22" → "Jan 22" (take end date) */
function shortLabel(label: string): string {
  if (!label) return '';
  const parts = label.split(/[-–]/);
  return parts[parts.length - 1].trim();
}

export function WeeklyTrendChart() {
  const { sheets, selectedCategories, selectedPriorities } = useDashboardContext();
  const [metric, setMetric] = useState<Metric>('sessions');
  const [groupBy, setGroupBy] = useState<GroupBy>('total');
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');

  if (sheets.length < 2) return null;

  // Get all unique categories across all sheets
  const allCategories = [...new Set(
    sheets.flatMap((s) => s.pages.map((p) => p.category)).filter(Boolean),
  )];

  // Apply active filters
  const activeCats = selectedCategories.size > 0 ? [...selectedCategories] : allCategories;

  // Build chart data — one entry per sheet (week)
  const data = sheets.map((sheet) => {
    // Filter pages by active categories & priorities
    let pages = sheet.pages.filter((p) =>
      activeCats.includes(p.category) &&
      (selectedPriorities.size === 0 || selectedPriorities.has(p.priority)),
    );

    const entry: Record<string, string | number> = {
      week: shortLabel(sheet.currPeriodLabel) || sheet.name,
      fullLabel: sheet.currPeriodLabel || sheet.name,
    };

    if (groupBy === 'total') {
      if (metric === 'sessions') {
        entry['Sessions'] = pages.reduce((a, p) => a + p.currPeriod.sessions, 0);
      } else if (metric === 'bounceRate') {
        entry['Bounce Rate'] = pages.length
          ? parseFloat((pages.reduce((a, p) => a + p.currPeriod.bounceRate, 0) / pages.length).toFixed(1))
          : 0;
      } else {
        entry['Avg Time (s)'] = pages.length
          ? parseFloat((pages.reduce((a, p) => a + p.currPeriod.avgTimeSec, 0) / pages.length).toFixed(0))
          : 0;
      }
    } else {
      // Per-category
      for (const cat of activeCats) {
        const catPages = pages.filter((p) => p.category === cat);
        const shortCat = cat.length > 18 ? cat.slice(0, 16) + '…' : cat;
        if (metric === 'sessions') {
          entry[shortCat] = catPages.reduce((a, p) => a + p.currPeriod.sessions, 0);
        } else if (metric === 'bounceRate') {
          entry[shortCat] = catPages.length
            ? parseFloat((catPages.reduce((a, p) => a + p.currPeriod.bounceRate, 0) / catPages.length).toFixed(1))
            : 0;
        } else {
          entry[shortCat] = catPages.length
            ? parseFloat((catPages.reduce((a, p) => a + p.currPeriod.avgTimeSec, 0) / catPages.length).toFixed(0))
            : 0;
        }
      }
    }

    return entry;
  });

  const seriesKeys = groupBy === 'total'
    ? [metric === 'sessions' ? 'Sessions' : metric === 'bounceRate' ? 'Bounce Rate' : 'Avg Time (s)']
    : activeCats.map((c) => c.length > 18 ? c.slice(0, 16) + '…' : c);

  const yFormatter = (v: number) =>
    metric === 'sessions' ? v.toLocaleString() :
    metric === 'bounceRate' ? `${v}%` :
    formatTime(v);

  const tooltipFormatter = (value: number, name: string) => {
    const label = metric === 'sessions' ? value.toLocaleString() :
      metric === 'bounceRate' ? `${value}%` :
      formatTime(value);
    return [label, name];
  };

  const lineColors = groupBy === 'total'
    ? ['#378ADD']
    : activeCats.map((cat) => categoryColor(cat));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      {/* Header + controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-semibold text-gray-800">Week-over-Week Trend</h3>
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric selector */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
            {(['sessions', 'bounceRate', 'avgTime'] as Metric[]).map((m) => (
              <button
                key={m}
                onClick={() => setMetric(m)}
                className={`px-2.5 py-1 font-medium transition-colors ${metric === m ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'} border-l border-gray-200 first:border-l-0`}
              >
                {m === 'sessions' ? 'Sessions' : m === 'bounceRate' ? 'Bounce Rate' : 'Avg Time'}
              </button>
            ))}
          </div>

          {/* Group by */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
            <button
              onClick={() => setGroupBy('total')}
              className={`px-2.5 py-1 font-medium transition-colors ${groupBy === 'total' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              Total
            </button>
            <button
              onClick={() => setGroupBy('category')}
              className={`px-2.5 py-1 font-medium transition-colors border-l border-gray-200 ${groupBy === 'category' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              By Category
            </button>
          </div>

          {/* Chart type */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
            <button onClick={() => setChartType('line')} className={`px-2.5 py-1 font-medium transition-colors ${chartType === 'line' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
              Line
            </button>
            <button onClick={() => setChartType('bar')} className={`px-2.5 py-1 font-medium transition-colors border-l border-gray-200 ${chartType === 'bar' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
              Bar
            </button>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        {chartType === 'line' ? (
          <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={48} tickFormatter={yFormatter} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              formatter={tooltipFormatter}
              labelFormatter={(label, payload) => {
                const full = payload?.[0]?.payload?.fullLabel ?? label;
                return full;
              }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {seriesKeys.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={lineColors[i] ?? PALETTE[i % PALETTE.length]}
                strokeWidth={2}
                dot={{ r: 4, fill: lineColors[i] ?? PALETTE[i % PALETTE.length] }}
                activeDot={{ r: 6 }}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barSize={groupBy === 'category' ? 10 : 24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={48} tickFormatter={yFormatter} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              formatter={tooltipFormatter}
              labelFormatter={(label, payload) => payload?.[0]?.payload?.fullLabel ?? label}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {seriesKeys.map((key, i) => (
              <Bar key={key} dataKey={key} fill={lineColors[i] ?? PALETTE[i % PALETTE.length]} radius={[3, 3, 0, 0]} />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
