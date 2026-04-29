import type { CROSheet } from '../types';
import { parseSheetRows } from './parseRows';

const SKIP_SHEETS = ['benchmarks'];

export function extractSheetId(urlOrId: string): string {
  const m = urlOrId.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return urlOrId.trim();
}

// ─── Apps Script (JSONP, fully automatic) ─────────────────────────────────────

function jsonpFetch(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const cbName = `_gas_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Request timed out after 30 s. Check the web app URL and try again.'));
    }, 30_000);

    function cleanup() {
      clearTimeout(timer);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any)[cbName];
      script.parentNode?.removeChild(script);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any)[cbName] = (data: unknown) => { cleanup(); resolve(data); };

    const script = document.createElement('script');
    const sep = url.includes('?') ? '&' : '?';
    script.src = `${url}${sep}callback=${cbName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error(
        'Could not load the Apps Script URL. ' +
        'Make sure the script is deployed with "Who has access: Anyone" and the URL ends with /exec.',
      ));
    };
    document.head.appendChild(script);
  });
}

export async function fetchFromAppsScript(webAppUrl: string): Promise<CROSheet[]> {
  let json: unknown;
  try {
    json = await jsonpFetch(webAppUrl);
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
  if (!Array.isArray(json)) {
    throw new Error('Unexpected response from Apps Script — expected an array of sheets.');
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (json as any[])
    .filter((sheet) => !SKIP_SHEETS.includes(String(sheet.name ?? '').toLowerCase().trim()))
    .map((sheet) => parseSheetRows(String(sheet.name ?? 'Sheet'), sheet.data ?? []))
    .filter((s) => s.pages.length > 0);
}

// ─── Manual mode (gviz/tq CSV) ────────────────────────────────────────────────

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const cells: string[] = [];
    let inQuotes = false;
    let cell = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inQuotes && line[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (c === ',' && !inQuotes) {
        cells.push(cell);
        cell = '';
      } else {
        cell += c;
      }
    }
    cells.push(cell);
    rows.push(cells);
  }
  return rows;
}

async function fetchSheetCSV(sheetId: string, sheetName: string): Promise<string[][]> {
  const url =
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq` +
    `?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(
      `Could not fetch sheet "${sheetName}" (HTTP ${res.status}). ` +
      `Make sure the spreadsheet is shared as "Anyone with the link can view".`,
    );
  }
  const text = await res.text();
  if (text.trimStart().startsWith('<')) {
    throw new Error(`Sheet "${sheetName}" not found or the spreadsheet is not publicly shared.`);
  }
  return parseCSV(text);
}

export async function fetchAllSheets(sheetId: string, sheetNames: string[]): Promise<CROSheet[]> {
  const sheets: CROSheet[] = [];
  for (const name of sheetNames) {
    const n = name.trim();
    if (!n || SKIP_SHEETS.includes(n.toLowerCase())) continue;
    const rows = await fetchSheetCSV(sheetId, n);
    const sheet = parseSheetRows(n, rows);
    if (sheet.pages.length > 0) sheets.push(sheet);
  }
  return sheets;
}
