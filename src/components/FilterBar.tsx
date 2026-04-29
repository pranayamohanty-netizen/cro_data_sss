import React from 'react';
import { useDashboardContext } from '../hooks/useDashboardContext';
import { useDashboard } from '../hooks/useDashboard';
import { categoryColor, PRIORITY_COLORS } from '../utils/colors';

export function FilterBar() {
  const { selectedCategories, toggleCategory, clearCategories, selectedPriorities, togglePriority, clearPriorities, searchQuery, setSearchQuery } = useDashboardContext();
  const { categories, priorities, filteredPages } = useDashboard();

  if (categories.length === 0) return null;

  const allCatsSelected = selectedCategories.size === 0;
  const allPrioritiesSelected = selectedPriorities.size === 0;

  return (
    <div className="bg-white border-b border-gray-100 sticky top-[57px] z-10">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center gap-3">
        {/* Category chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-gray-500 mr-0.5">Category</span>
          <button
            onClick={clearCategories}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${allCatsSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = selectedCategories.has(cat);
            const color = categoryColor(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className="px-2.5 py-1 rounded-full text-xs font-medium transition-all"
                style={active
                  ? { backgroundColor: color, color: '#fff' }
                  : { backgroundColor: `${color}18`, color }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="h-4 w-px bg-gray-200 hidden sm:block" />

        {/* Priority chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-gray-500 mr-0.5">Priority</span>
          <button
            onClick={clearPriorities}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${allPrioritiesSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            All
          </button>
          {priorities.map((p) => {
            const active = selectedPriorities.has(p);
            const color = PRIORITY_COLORS[p] ?? '#888';
            return (
              <button
                key={p}
                onClick={() => togglePriority(p)}
                className="px-2.5 py-1 rounded-full text-xs font-medium transition-all"
                style={active ? { backgroundColor: color, color: '#fff' } : { backgroundColor: `${color}20`, color }}
              >
                {p}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="ml-auto relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pages…"
            className="pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 w-44"
          />
        </div>

        {/* Count */}
        <span className="text-xs text-gray-400 flex-shrink-0">{filteredPages.length} page{filteredPages.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}
