import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { PREV_COLOR, CURR_COLOR } from '../../utils/colors';

export function BounceRateChart() {
  const { filteredPages, activeSheet } = useDashboard();

  if (!activeSheet || filteredPages.length === 0) return null;

  // Group by category — avg bounce rate
  const catMap = new Map<string, { prevSum: number; currSum: number; count: number }>();
  for (const p of filteredPages) {
    const e = catMap.get(p.category) ?? { prevSum: 0, currSum: 0, count: 0 };
    e.prevSum += p.prevPeriod.bounceRate;
    e.currSum += p.currPeriod.bounceRate;
    e.count += 1;
    catMap.set(p.category, e);
  }

  const data = [...catMap.entries()].map(([cat, v]) => ({
    name: cat.length > 14 ? cat.slice(0, 12) + '…' : cat,
    [activeSheet.prevPeriodLabel]: parseFloat((v.prevSum / v.count).toFixed(1)),
    [activeSheet.currPeriodLabel]: parseFloat((v.currSum / v.count).toFixed(1)),
  }));

  const allRates = filteredPages.map((p) => p.currPeriod.bounceRate);
  const avgRate = allRates.reduce((a, b) => a + b, 0) / allRates.length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Avg Bounce Rate by Category (%)</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barSize={18} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={36} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
            formatter={(value: number, name: string) => [`${value}%`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine y={parseFloat(avgRate.toFixed(1))} stroke="#EF9F27" strokeDasharray="4 4" label={{ value: `Avg ${avgRate.toFixed(1)}%`, position: 'insideTopRight', fontSize: 10, fill: '#EF9F27' }} />
          <Bar dataKey={activeSheet.prevPeriodLabel} fill={PREV_COLOR} radius={[3, 3, 0, 0]} />
          <Bar dataKey={activeSheet.currPeriodLabel} fill={CURR_COLOR} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
