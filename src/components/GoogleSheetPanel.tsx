import React, { useState, useEffect } from 'react';
import { useDashboardContext } from '../hooks/useDashboardContext';

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

const INTERVAL_OPTIONS = [
  { label: '30 s', value: 30 },
  { label: '1 min', value: 60 },
  { label: '5 min', value: 300 },
  { label: '15 min', value: 900 },
];

const APPS_SCRIPT_CODE = `function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets().map(s => ({
    name: s.getName(),
    data: s.getDataRange().getDisplayValues()
  }));
  const json = JSON.stringify(sheets);
  const callback = e && e.parameter && e.parameter.callback;
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}`;

type ConnectMode = 'apps-script' | 'manual';

export function GoogleSheetConnectForm() {
  const { connectGoogleSheet, connectViaAppsScript, isLoading } = useDashboardContext();
  const [mode, setMode] = useState<ConnectMode>('apps-script');
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const [webAppUrl, setWebAppUrl] = useState('');
  const [url, setUrl] = useState('');
  const [namesRaw, setNamesRaw] = useState('');

  const handleAppsScriptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!webAppUrl.trim()) return;
    connectViaAppsScript(webAppUrl.trim());
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const names = namesRaw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!url.trim() || names.length === 0) return;
    connectGoogleSheet(url.trim(), names);
  };

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(APPS_SCRIPT_CODE); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* */ }
  };

  return (
    <div className="space-y-4">
      <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
        <button onClick={() => setMode('apps-script')} className={`flex-1 py-1.5 font-medium transition-colors ${mode === 'apps-script' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
          Auto-detect (Apps Script)
        </button>
        <button onClick={() => setMode('manual')} className={`flex-1 py-1.5 font-medium transition-colors border-l border-gray-200 ${mode === 'manual' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
          Manual (tab names)
        </button>
      </div>

      {mode === 'apps-script' ? (
        <form onSubmit={handleAppsScriptSubmit} className="space-y-3">
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 text-xs text-indigo-700">
            <strong>Zero-config:</strong> All sheet tabs are auto-detected — no tab names needed. New tabs appear on next refresh.
          </div>

          <button type="button" onClick={() => setShowSteps((v) => !v)} className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium">
            <svg className={`w-3.5 h-3.5 transition-transform ${showSteps ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            {showSteps ? 'Hide setup steps' : 'How to set up (one-time, 2 min)'}
          </button>

          {showSteps && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 space-y-3 text-xs text-gray-700">
              <ol className="space-y-2 list-none">
                {[
                  'Open your Google Sheet → click Extensions → Apps Script',
                  'Replace all code with the script below, then click Save',
                  'Click Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone → Deploy',
                  'Copy the Web app URL and paste it below',
                ].map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-[10px]">{i + 1}</span>
                    <span dangerouslySetInnerHTML={{ __html: step.replace(/→/g, '→').replace(/(Extensions|Apps Script|Deploy|New deployment|Web app|Me|Anyone|Save)/g, '<strong>$1</strong>') }} />
                  </li>
                ))}
              </ol>
              <div className="relative">
                <pre className="bg-gray-900 text-green-300 rounded-lg p-3 text-[10px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">{APPS_SCRIPT_CODE}</pre>
                <button type="button" onClick={handleCopy} className="absolute top-2 right-2 text-[10px] bg-gray-700 hover:bg-gray-600 text-gray-200 px-2 py-1 rounded transition-colors">
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Apps Script Web App URL</label>
            <input type="text" value={webAppUrl} onChange={(e) => setWebAppUrl(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
          </div>

          <button type="submit" disabled={isLoading || !webAppUrl.trim()} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium py-2 rounded-lg transition-colors">
            {isLoading ? 'Connecting…' : 'Connect — Auto-detect all sheets'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Google Sheet URL or ID</label>
            <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sheet tab names</label>
            <input type="text" value={namesRaw} onChange={(e) => setNamesRaw(e.target.value)} placeholder="Jan 22 (26), Jan 29 (26), Feb 5 (26)" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            <p className="mt-1 text-xs text-gray-500">Comma-separated, exactly as shown in the sheet tabs.</p>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 text-xs text-indigo-700">
            <strong>No API key needed.</strong> Set the spreadsheet to "Anyone with the link can view".
          </div>
          <button type="submit" disabled={isLoading || !url.trim() || !namesRaw.split(',').some((s) => s.trim())} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium py-2 rounded-lg transition-colors">
            {isLoading ? 'Connecting…' : 'Connect Google Sheet'}
          </button>
        </form>
      )}
    </div>
  );
}

export function GoogleSheetStatusBar() {
  const { googleConfig, autoRefresh, refreshInterval, lastUpdated, isLoading, refreshData, disconnectGoogleSheet, updateSheetNames, setAutoRefresh, setRefreshInterval } = useDashboardContext();
  const [editingTabs, setEditingTabs] = useState(false);
  const [tabsInput, setTabsInput] = useState('');

  useEffect(() => { if (googleConfig) setTabsInput(googleConfig.sheetNames.join(', ')); }, [googleConfig]);

  if (!googleConfig) return null;

  const isAppsScript = !!googleConfig.appsScriptUrl;

  return (
    <div className="max-w-7xl mx-auto px-4 pt-3 space-y-2">
      <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
          <span className="text-sm font-medium text-green-800 truncate">Google Sheets</span>
          <span className="text-xs text-green-600">({isAppsScript ? 'auto' : `${googleConfig.sheetNames.length} tab${googleConfig.sheetNames.length !== 1 ? 's' : ''}`})</span>
        </div>
        {lastUpdated && <span className="text-xs text-green-600 flex-shrink-0">Updated {timeAgo(lastUpdated)}</span>}
        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {!isAppsScript && <button onClick={() => setEditingTabs((v) => !v)} className="text-xs text-green-700 hover:text-green-900 underline underline-offset-2 transition-colors">{editingTabs ? 'Cancel' : 'Edit tabs'}</button>}
          <label className="flex items-center gap-1.5 text-xs text-green-700 cursor-pointer select-none">
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} className="accent-green-600" />
            Auto-refresh
          </label>
          {autoRefresh && (
            <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} className="text-xs border border-green-300 rounded px-1.5 py-0.5 bg-white text-green-700 focus:outline-none">
              {INTERVAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          )}
          <button onClick={refreshData} disabled={isLoading} className="flex items-center gap-1 text-xs bg-green-100 hover:bg-green-200 disabled:opacity-50 text-green-700 font-medium px-2.5 py-1 rounded-lg transition-colors">
            <svg className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {isLoading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button onClick={disconnectGoogleSheet} className="text-xs text-green-600 hover:text-red-600 transition-colors">Disconnect</button>
        </div>
      </div>
      {editingTabs && !isAppsScript && (
        <div className="bg-white border border-green-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-600 flex-shrink-0">Sheet tabs:</span>
          <input type="text" value={tabsInput} onChange={(e) => setTabsInput(e.target.value)} className="flex-1 min-w-48 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="Jan 22 (26), Jan 29 (26)" />
          <button onClick={() => { const names = tabsInput.split(',').map((s) => s.trim()).filter(Boolean); if (names.length) updateSheetNames(names).then(() => setEditingTabs(false)); }} disabled={isLoading} className="text-xs bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
            {isLoading ? 'Saving…' : 'Save & refresh'}
          </button>
        </div>
      )}
    </div>
  );
}
