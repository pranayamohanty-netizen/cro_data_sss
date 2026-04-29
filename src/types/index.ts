export interface PageMetrics {
  sessions: number;
  avgTimeSec: number;
  avgTimeRaw: string;
  bounceRate: number; // 0–100
}

export interface CROPage {
  category: string;
  name: string;
  owner: string;
  url: string;
  priority: string; // 'High' | 'Med' | 'Low' | ''
  priorityReason: string;
  primaryCTA: string;
  campaignCoverage: string; // 'No' | 'Yes (LinkedIn)' | 'Planned (LinkedIn)' | ...
  prevPeriod: PageMetrics;
  currPeriod: PageMetrics;
}

export interface CROSheet {
  name: string;
  pages: CROPage[];
  prevPeriodLabel: string;
  currPeriodLabel: string;
}

export type SortKey =
  | 'name'
  | 'category'
  | 'owner'
  | 'priority'
  | 'sessions'
  | 'bounceRate'
  | 'avgTime';

export interface SortConfig {
  key: SortKey;
  direction: 'asc' | 'desc';
}
