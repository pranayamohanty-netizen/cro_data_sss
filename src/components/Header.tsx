import React, { useRef } from 'react';
import { useDashboardContext } from '../hooks/useDashboardContext';

export function Header() {
  const { loadFile, isLoading, fileName, googleConfig, sheets, selectedSheetIdx, setSelectedSheetIdx } = useDashboardContext();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
    e.target.value = '';
  };

  const activeSheet = sheets[selectedSheetIdx];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo / icon */}
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 leading-tight">FY27 CRO Analytics</h1>
            {(fileName || googleConfig) && (
              <p className="text-xs text-gray-400 truncate">
                {fileName || 'Google Sheets'}
                {activeSheet && ` · ${activeSheet.currPeriodLabel}`}
              </p>
            )}
          </div>
        </div>

        {/* Week tabs (shown when data loaded) */}
        {sheets.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar flex-1 min-w-0 justify-center">
            {sheets.map((s, i) => (
              <button
                key={s.name}
                onClick={() => setSelectedSheetIdx(i)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  i === selectedSheetIdx
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {/* Upload button */}
        <div className="flex-shrink-0">
          <input ref={inputRef} type="file" accept=".xlsx" onChange={handleFile} className="hidden" />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={isLoading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            Upload file
          </button>
        </div>
      </div>
    </header>
  );
}
