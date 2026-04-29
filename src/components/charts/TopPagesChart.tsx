import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { categoryColor } from '../../utils/colors';

export function TopPagesChart() {
  const { filteredPages } = useDashboard();

  if (filteredPages.length === 0) return null;

  const top10 = [...filteredPages]
    .sort((a, b) => b.currPeriod.sessions - a.currPeriod.sessions)
    .slice(0, 10);

  const data = top10.map((p) => ({
    name: p.name.length > 16 ? p.name.slice(0, 14) + '…' : p.name,
    fullName: p.name,
    sessions: p.currPeriod.sessions,
    category: p.category,
    delta: p.prevPeriod.sessions > 0
      ? ((p.currPeriod.sessions - p.prevPeriod.sessions) / p.prevPeriod.sessions) * 100
      : null,
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Top Pages by Sessions (Current Period)</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, left: 8, bottom: 0 }} barSize={14}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11, fill: '#374151' }}
            axisLine={false}
            tickLine={false}
            width={80}
          />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
            formatter={(value: number, _name: string, props) => {
              const d = props.payload;
              const delta = d.delta !== null ? ` (${d.delta > 0 ? '+' : ''}${d.delta.toFixed(1)}% vs prev)` : '';
              return [`${value.toLocaleString()}${delta}`, d.fullName];
            }}
          />
          <Bar dataKey="sessions" radius={[0, 3, 3, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={categoryColor(entry.category)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
