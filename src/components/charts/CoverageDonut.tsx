import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDashboard } from '../../hooks/useDashboard';
import { PALETTE } from '../../utils/colors';

export function CoverageDonut() {
  const { filteredPages } = useDashboard();
  if (filteredPages.length === 0) return null;

  // Count by coverage type
  const countMap = new Map<string, number>();
  for (const p of filteredPages) {
    const key = p.campaignCoverage || 'No';
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  }

  const data = [...countMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-2">Digital Campaign Coverage</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
            formatter={(value: number, name: string) => [
              `${value} pages (${((value / filteredPages.length) * 100).toFixed(0)}%)`,
              name,
            ]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11 }}
            formatter={(value: string) => value.length > 22 ? value.slice(0, 20) + '…' : value}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
