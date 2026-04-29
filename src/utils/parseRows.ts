import type { CROSheet, CROPage, PageMetrics } from '../types';

function parseTimeSec(t: string): number {
  if (!t) return 0;
  // "1m 04s" or "1m04s"
  const mMatch = t.match(/(\d+)\s*m\s*(\d+)\s*s/);
  if (mMatch) return parseInt(mMatch[1]) * 60 + parseInt(mMatch[2]);
  // "1m" only
  const mOnly = t.match(/^(\d+)\s*m$/);
  if (mOnly) return parseInt(mOnly[1]) * 60;
  // "18s"
  const sMatch = t.match(/(\d+)\s*s/);
  if (sMatch) return parseInt(sMatch[1]);
  return 0;
}

function parsePct(p: string): number {
  if (!p) return 0;
  return parseFloat(p.replace('%', '').trim()) || 0;
}

function parseNum(n: string): number {
  if (!n) return 0;
  return parseInt(String(n).replace(/[^0-9]/g, '')) || 0;
}

function makeMetrics(sessions: string, time: string, bounce: string): PageMetrics {
  return {
    sessions: parseNum(sessions),
    avgTimeSec: parseTimeSec(time),
    avgTimeRaw: time || '0s',
    bounceRate: parsePct(bounce),
  };
}

/** Parse one sheet's rows (array-of-arrays) into a CROSheet. */
export function parseSheetRows(name: string, rows: unknown[][]): CROSheet {
  // Expected layout:
  // Row 0 (index): "Page Details (Fixed)" … "Sessions" … "Avg Time" … "Bounce Rate (%)"  (merged group headers)
  // Row 1: "Page Category","Page Name","Page Owner","URL","Priority","Priority Reason","Primary CTA","Campaign Coverage",
  //        "<prev label>","<curr label>", "<prev label>","<curr label>", "<prev label>","<curr label>"
  // Row 2+: data (merged cells in col 0 for category — carry forward)

  if (rows.length < 3) return { name, pages: [], prevPeriodLabel: '', currPeriodLabel: '' };

  const g = (row: unknown[], i: number) => String(row[i] ?? '').trim();

  // Detect column layout dynamically from row 0 (group header row)
  const groupRow = rows[0];
  // Find metric group columns: Sessions, Avg Time, Bounce Rate
  // Each spans 2 columns (prev + curr period)
  interface MetricGroup { col: number; type: 'sessions' | 'avgTime' | 'bounceRate' }
  const groups: MetricGroup[] = [];
  for (let c = 8; c < groupRow.length; c++) {
    const hdr = g(groupRow, c).toLowerCase();
    if (hdr.includes('session')) groups.push({ col: c, type: 'sessions' });
    else if (hdr.includes('avg') || hdr.includes('time')) groups.push({ col: c, type: 'avgTime' });
    else if (hdr.includes('bounce')) groups.push({ col: c, type: 'bounceRate' });
  }

  // Fall back to fixed positions if auto-detect misses
  const sessCol = groups.find(g => g.type === 'sessions')?.col ?? 8;
  const timeCol = groups.find(g => g.type === 'avgTime')?.col ?? 10;
  const bounceCol = groups.find(g => g.type === 'bounceRate')?.col ?? 12;

  // Period labels from row 1
  const headerRow = rows[1];
  const prevPeriodLabel = g(headerRow, sessCol) || 'Previous Period';
  const currPeriodLabel = g(headerRow, sessCol + 1) || 'Current Period';

  const pages: CROPage[] = [];
  let lastCategory = '';

  for (const row of rows.slice(2)) {
    const cat = g(row, 0);
    if (cat) lastCategory = cat;

    const pageName = g(row, 1);
    if (!pageName) continue;

    pages.push({
      category: lastCategory,
      name: pageName,
      owner: g(row, 2),
      url: g(row, 3),
      priority: g(row, 4),
      priorityReason: g(row, 5),
      primaryCTA: g(row, 6),
      campaignCoverage: g(row, 7),
      prevPeriod: makeMetrics(
        g(row, sessCol),
        g(row, timeCol),
        g(row, bounceCol),
      ),
      currPeriod: makeMetrics(
        g(row, sessCol + 1),
        g(row, timeCol + 1),
        g(row, bounceCol + 1),
      ),
    });
  }

  return { name, pages, prevPeriodLabel, currPeriodLabel };
}
