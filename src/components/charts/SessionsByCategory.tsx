import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { categoryColor } from '../../utils/colors';
import { PREV_COLOR, CURR_COLOR } from '../../utils/colors';

export function SessionsByCategory() {
  const { filteredPages, activeSheet } = useDashboard();

  if (!activeSheet || filteredPages.length === 0) return null;

  // Group by category
  const catMap = new Map<string, { prev: number; curr: number }>();
  for (const p of filteredPages) {
    const existing = catMap.get(p.category) ?? { prev: 0, curr: 0 };
    existing.prev += p.prevPeriod.sessions;
    existing.curr += p.currPeriod.sessions;
    catMap.set(p.category, existing);
  }

  const data = [...catMap.entries()].map(([cat, v]) => ({
    name: cat.length > 14 ? cat.slice(0, 12) + '…' : cat,
    fullName: cat,
    [activeSheet.prevPeriodLabel]: v.prev,
    [activeSheet.currPeriodLabel]: v.curr,
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Sessions by Category</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barSize={18} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
            formatter={(value: number, name: string) => [value.toLocaleString(), name]}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey={activeSheet.prevPeriodLabel} fill={PREV_COLOR} radius={[3, 3, 0, 0]} />
          <Bar dataKey={activeSheet.currPeriodLabel} fill={CURR_COLOR} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
