import * as XLSX from 'xlsx';
import type { CROSheet } from '../types';
import { parseSheetRows } from './parseRows';

const SKIP_SHEETS = ['benchmarks', 'sheet1'];

export function parseFile(buffer: ArrayBuffer): CROSheet[] {
  const data = new Uint8Array(buffer);
  const wb = XLSX.read(data, { type: 'array' });

  return wb.SheetNames
    .filter((n) => !SKIP_SHEETS.includes(n.toLowerCase().trim()))
    .map((sheetName) => {
      const ws = wb.Sheets[sheetName];
      const rows: unknown[][] = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        defval: '',
        raw: false,
      });
      return parseSheetRows(sheetName, rows);
    })
    .filter((s) => s.pages.length > 0);
}
