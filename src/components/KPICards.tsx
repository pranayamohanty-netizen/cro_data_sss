import React from 'react';
import { useDashboard } from '../hooks/useDashboard';

function formatTime(secs: number): string {
  if (secs === 0) return '0s';
  if (secs < 60) return `${Math.round(secs)}s`;
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function Delta({ value, inverse = false, suffix = '%', decimals = 1 }: { value: number | null; inverse?: boolean; suffix?: string; decimals?: number }) {
  if (value === null || isNaN(value)) return <span className="text-xs text-gray-400">—</span>;
  const good = inverse ? value < 0 : value > 0;
  const color = value === 0 ? 'text-gray-400' : good ? 'text-emerald-600' : 'text-red-500';
  const arrow = value > 0 ? '↑' : value < 0 ? '↓' : '→';
  const abs = Math.abs(value).toFixed(decimals);
  return (
    <span className={`text-xs font-medium ${color}`}>
      {arrow} {abs}{suffix}
    </span>
  );
}

interface CardProps {
  label: string;
  value: string;
  sub?: string;
  delta?: React.ReactNode;
  icon: React.ReactNode;
  color: string;
}

function KPICard({ label, value, sub, delta, icon, color }: CardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>{icon}</div>
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      {delta && <div>{delta}</div>}
    </div>
  );
}

export function KPICards() {
  const { kpis, activeSheet } = useDashboard();
  if (!kpis || !activeSheet) return null;

  const periodLabel = activeSheet.currPeriodLabel;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <KPICard
        label="Total Sessions"
        value={kpis.totalSessionsCurr.toLocaleString()}
        sub={periodLabel}
        delta={<Delta value={kpis.sessionsDelta} suffix="% vs prev" />}
        icon={<svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>}
        color="bg-indigo-50"
      />
      <KPICard
        label="Prev Sessions"
        value={kpis.totalSessionsPrev.toLocaleString()}
        sub={activeSheet.prevPeriodLabel}
        icon={<svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        color="bg-slate-50"
      />
      <KPICard
        label="Avg Bounce Rate"
        value={`${kpis.avgBounceCurr.toFixed(1)}%`}
        sub="Current period"
        delta={<Delta value={kpis.bounceDelta} inverse suffix=" pp vs prev" decimals={1} />}
        icon={<svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" /></svg>}
        color="bg-orange-50"
      />
      <KPICard
        label="Avg Time on Page"
        value={formatTime(kpis.avgTimeCurr)}
        sub="Current period"
        delta={<Delta value={kpis.timeDelta !== null ? kpis.timeDelta : null} suffix="s vs prev" decimals={0} />}
        icon={<svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        color="bg-teal-50"
      />
      <KPICard
        label="High Priority"
        value={String(kpis.highPriority)}
        sub={`of ${kpis.total} pages`}
        icon={<svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l1.664 1.664M21 21l-1.5-1.5m-5.485-1.242L12 17.25 4.5 21V8.742m.164-4.078a2.15 2.15 0 011.743-1.342 48.507 48.507 0 0111.186 0c1.1.128 1.907 1.08 1.907 2.185v1.923M3.164 4.664L12 9.75l4.5-2.25" /></svg>}
        color="bg-red-50"
      />
      <KPICard
        label="With Campaign"
        value={String(kpis.withCampaign)}
        sub={`${((kpis.withCampaign / kpis.total) * 100).toFixed(0)}% of pages`}
        icon={<svg className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 01-1.44-4.282m3.102.069a18.03 18.03 0 01-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 018.835 2.535M10.34 6.66a23.847 23.847 0 008.835-2.535m0 0A23.74 23.74 0 0018.795 3m.38 1.125a23.91 23.91 0 011.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 001.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 010 3.46" /></svg>}
        color="bg-violet-50"
      />
    </div>
  );
}
