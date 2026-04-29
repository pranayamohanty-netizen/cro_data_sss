import React, {
  createContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from 'react';
import type { CROSheet, SortConfig } from '../types';
import { parseFile } from '../utils/parseXlsx';
import { fetchAllSheets, fetchFromAppsScript, extractSheetId } from '../utils/googleSheets';

export interface GoogleConfig {
  sheetId: string;
  sheetNames: string[];
  spreadsheetTitle: string;
  appsScriptUrl?: string;
}

interface DashboardState {
  sheets: CROSheet[];
  fileName: string;
  selectedSheetIdx: number;
  selectedCategories: Set<string>;
  selectedPriorities: Set<string>;
  searchQuery: string;
  sortConfig: SortConfig;
  currentPage: number;
  isLoading: boolean;
  error: string | null;
  googleConfig: GoogleConfig | null;
  autoRefresh: boolean;
  refreshInterval: number;
  lastUpdated: Date | null;
}

interface DashboardActions {
  loadFile: (file: File) => void;
  setSelectedSheetIdx: (idx: number) => void;
  toggleCategory: (cat: string) => void;
  clearCategories: () => void;
  togglePriority: (p: string) => void;
  clearPriorities: () => void;
  setSearchQuery: (q: string) => void;
  setSortConfig: (c: SortConfig) => void;
  setCurrentPage: (p: number) => void;
  clearError: () => void;
  connectGoogleSheet: (sheetUrl: string, sheetNames: string[]) => Promise<void>;
  connectViaAppsScript: (webAppUrl: string) => Promise<void>;
  disconnectGoogleSheet: () => void;
  refreshData: () => Promise<void>;
  updateSheetNames: (names: string[]) => Promise<void>;
  setAutoRefresh: (enabled: boolean) => void;
  setRefreshInterval: (seconds: number) => void;
}

export type DashboardContextValue = DashboardState & DashboardActions;

export const DashboardContext = createContext<DashboardContextValue | null>(null);

function defaultSheetIdx(sheets: CROSheet[]): number {
  return sheets.length > 0 ? sheets.length - 1 : 0;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [sheets, setSheets] = useState<CROSheet[]>([]);
  const [fileName, setFileName] = useState('');
  const [selectedSheetIdx, setSelectedSheetIdxState] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [selectedPriorities, setSelectedPriorities] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQueryState] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'sessions', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleConfig, setGoogleConfig] = useState<GoogleConfig | null>(null);
  const [autoRefresh, setAutoRefreshState] = useState(false);
  const [refreshInterval, setRefreshIntervalState] = useState(60);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const applySheets = useCallback((parsed: CROSheet[]) => {
    setSheets(parsed);
    setSelectedSheetIdxState(defaultSheetIdx(parsed));
    setSelectedCategories(new Set());
    setSelectedPriorities(new Set());
    setSearchQueryState('');
    setCurrentPage(1);
  }, []);

  const loadFile = useCallback((file: File) => {
    setIsLoading(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = parseFile(e.target!.result as ArrayBuffer);
        if (parsed.length === 0) {
          setError('No CRO data found in the uploaded file.');
        } else {
          applySheets(parsed);
          setFileName(file.name);
          setGoogleConfig(null);
          setLastUpdated(null);
        }
      } catch (err) {
        setError(`Parse failed: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => { setError('Failed to read the file.'); setIsLoading(false); };
    reader.readAsArrayBuffer(file);
  }, [applySheets]);

  const doFetch = useCallback(async (config: GoogleConfig) => {
    const parsed = config.appsScriptUrl
      ? await fetchFromAppsScript(config.appsScriptUrl)
      : await fetchAllSheets(config.sheetId, config.sheetNames);
    if (parsed.length === 0) throw new Error('No CRO data found. Check the sheet tab names.');
    applySheets(parsed);
    setLastUpdated(new Date());
    return parsed;
  }, [applySheets]);

  const connectGoogleSheet = useCallback(async (sheetUrl: string, sheetNames: string[]) => {
    setIsLoading(true);
    setError(null);
    try {
      const sheetId = extractSheetId(sheetUrl);
      const config: GoogleConfig = { sheetId, sheetNames, spreadsheetTitle: sheetNames[0] ?? 'Google Sheet' };
      await doFetch(config);
      setGoogleConfig(config);
      setFileName('');
    } catch (err) {
      setError(`Google Sheets: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  }, [doFetch]);

  const connectViaAppsScript = useCallback(async (webAppUrl: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const config: GoogleConfig = { sheetId: '', sheetNames: [], spreadsheetTitle: 'Google Sheet', appsScriptUrl: webAppUrl };
      const parsed = await doFetch(config);
      setGoogleConfig({ ...config, spreadsheetTitle: parsed[0]?.name ?? 'Google Sheet' });
      setFileName('');
    } catch (err) {
      setError(`Apps Script: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  }, [doFetch]);

  const refreshData = useCallback(async () => {
    if (!googleConfig) return;
    setIsLoading(true);
    setError(null);
    try { await doFetch(googleConfig); }
    catch (err) { setError(`Refresh failed: ${err instanceof Error ? err.message : String(err)}`); }
    finally { setIsLoading(false); }
  }, [googleConfig, doFetch]);

  const updateSheetNames = useCallback(async (names: string[]) => {
    if (!googleConfig) return;
    setIsLoading(true);
    setError(null);
    try {
      const cfg = { ...googleConfig, sheetNames: names };
      await doFetch(cfg);
      setGoogleConfig(cfg);
    } catch (err) {
      setError(`Update failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally { setIsLoading(false); }
  }, [googleConfig, doFetch]);

  const disconnectGoogleSheet = useCallback(() => {
    setGoogleConfig(null); setSheets([]); setFileName(''); setLastUpdated(null);
    setAutoRefreshState(false);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  useEffect(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (autoRefresh && googleConfig) {
      timerRef.current = setInterval(() => { refreshData(); }, refreshInterval * 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [autoRefresh, refreshInterval, googleConfig, refreshData]);

  const setSelectedSheetIdx = useCallback((idx: number) => {
    setSelectedSheetIdxState(idx);
    setSelectedCategories(new Set());
    setSelectedPriorities(new Set());
    setCurrentPage(1);
  }, []);

  const toggleCategory = useCallback((cat: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
    setCurrentPage(1);
  }, []);

  const clearCategories = useCallback(() => {
    setSelectedCategories(new Set()); setCurrentPage(1);
  }, []);

  const togglePriority = useCallback((p: string) => {
    setSelectedPriorities((prev) => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });
    setCurrentPage(1);
  }, []);

  const clearPriorities = useCallback(() => {
    setSelectedPriorities(new Set()); setCurrentPage(1);
  }, []);

  const setSearchQuery = useCallback((q: string) => {
    setSearchQueryState(q); setCurrentPage(1);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <DashboardContext.Provider value={{
      sheets, fileName, selectedSheetIdx, selectedCategories, selectedPriorities,
      searchQuery, sortConfig, currentPage, isLoading, error, googleConfig,
      autoRefresh, refreshInterval, lastUpdated,
      loadFile, setSelectedSheetIdx, toggleCategory, clearCategories,
      togglePriority, clearPriorities, setSearchQuery, setSortConfig,
      setCurrentPage, clearError, connectGoogleSheet, connectViaAppsScript,
      disconnectGoogleSheet, refreshData, updateSheetNames,
      setAutoRefresh: setAutoRefreshState, setRefreshInterval: setRefreshIntervalState,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}
