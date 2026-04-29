export const PALETTE = [
  '#378ADD',
  '#EF9F27',
  '#1D9E75',
  '#D4537E',
  '#7F77DD',
  '#D85A30',
  '#5DADE2',
  '#888780',
];

// Category → color mapping
const CATEGORY_MAP: Record<string, string> = {
  'generic awareness': '#378ADD',
  'conversion': '#EF9F27',
  'product & platform': '#1D9E75',
  'solution': '#D4537E',
  'partners': '#7F77DD',
  'analyst': '#D85A30',
  'content syndication': '#5DADE2',
};

export function categoryColor(cat: string): string {
  const key = cat.toLowerCase().trim();
  for (const [k, v] of Object.entries(CATEGORY_MAP)) {
    if (key.includes(k)) return v;
  }
  // Deterministic fallback based on first char
  return PALETTE[cat.charCodeAt(0) % PALETTE.length];
}

export const PRIORITY_COLORS: Record<string, string> = {
  High: '#EF4444',
  Med: '#EF9F27',
  Low: '#1D9E75',
};

export const PREV_COLOR = '#93C5FD'; // light blue
export const CURR_COLOR = '#378ADD'; // solid blue
