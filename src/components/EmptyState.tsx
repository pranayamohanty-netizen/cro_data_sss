import React, { useRef, useState } from 'react';
import { useDashboardContext } from '../hooks/useDashboardContext';
import { GoogleSheetConnectForm } from './GoogleSheetPanel';

type Tab = 'xlsx' | 'google';

export function EmptyState() {
  const { loadFile } = useDashboardContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>('google');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f?.name.endsWith('.xlsx')) loadFile(f);
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-md mx-4 p-8">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-gray-900 text-center mb-1">Load your CRO data</h2>
        <p className="text-sm text-gray-500 text-center mb-6">Choose a source to get started.</p>

        {/* Tab switcher */}
        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs mb-4">
          <button
            onClick={() => setTab('xlsx')}
            className={`flex-1 py-1.5 font-medium transition-colors ${tab === 'xlsx' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            Upload .xlsx
          </button>
          <button
            onClick={() => setTab('google')}
            className={`flex-1 py-1.5 font-medium transition-colors border-l border-gray-200 ${tab === 'google' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            Google Sheets
          </button>
        </div>

        {tab === 'google' ? (
          <GoogleSheetConnectForm />
        ) : (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
          >
            <input ref={inputRef} type="file" accept=".xlsx" onChange={handleFile} className="hidden" />
            <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-sm text-gray-600 font-medium">Drop .xlsx file here</p>
            <p className="text-xs text-gray-400 mt-1">or click to browse</p>
          </div>
        )}

        <p className="text-xs text-gray-400 text-center mt-4">
          Connects via Google Sheets API v4. Sheet must be shared (anyone with link).
        </p>
      </div>
    </div>
  );
}
