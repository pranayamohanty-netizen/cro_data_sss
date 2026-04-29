import { useMemo } from 'react';
import { useDashboardContext } from './useDashboardContext';
import type { CROPage } from '../types';

const PAGE_SIZE = 12;

export function useDashboard() {
  const ctx = useDashboardContext();
  const { sheets, selectedSheetIdx, selectedCategories, selectedPriorities, searchQuery, sortConfig, currentPage } = ctx;

  const activeSheet = useMemo(
    () => (sheets.length > 0 ? sheets[Math.min(selectedSheetIdx, sheets.length - 1)] : null),
    [sheets, selectedSheetIdx],
  );

  const allPages = useMemo(() => activeSheet?.pages ?? [], [activeSheet]);

  const categories = useMemo(
    () => [...new Set(allPages.map((p) => p.category).filter(Boolean))],
    [allPages],
  );
  const owners = useMemo(
    () => [...new Set(allPages.map((p) => p.owner).filter(Boolean))].sort(),
    [allPages],
  );
  const priorities = useMemo(() => {
    const order = ['High', 'Med', 'Low'];
    const found = [...new Set(allPages.map((p) => p.priority).filter(Boolean))];
    return found.sort((a, b) => {
      const ia = order.indexOf(a); const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [allPages]);

  const filteredPages = useMemo(() => {
    let pages = allPages;
    if (selectedCategories.size > 0) pages = pages.filter((p) => selectedCategories.has(p.category));
    if (selectedPriorities.size > 0) pages = pages.filter((p) => selectedPriorities.has(p.priority));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      pages = pages.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.owner.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.primaryCTA.toLowerCase().includes(q),
      );
    }
    return pages;
  }, [allPages, selectedCategories, selectedPriorities, searchQuery]);

  const sortedPages = useMemo(() => {
    const sorted = [...filteredPages];
    const { key, direction } = sortConfig;
    const mult = direction === 'asc' ? 1 : -1;
    sorted.sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      if (key === 'name') { av = a.name; bv = b.name; }
      else if (key === 'category') { av = a.category; bv = b.category; }
      else if (key === 'owner') { av = a.owner; bv = b.owner; }
      else if (key === 'priority') {
        const order = ['High', 'Med', 'Low'];
        av = order.indexOf(a.priority); bv = order.indexOf(b.priority);
        if (av === -1) av = 99; if (bv === -1) bv = 99;
      }
      else if (key === 'sessions') { av = a.currPeriod.sessions; bv = b.currPeriod.sessions; }
      else if (key === 'bounceRate') { av = a.currPeriod.bounceRate; bv = b.currPeriod.bounceRate; }
      else if (key === 'avgTime') { av = a.currPeriod.avgTimeSec; bv = b.currPeriod.avgTimeSec; }
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * mult;
      return ((av as number) - (bv as number)) * mult;
    });
    return sorted;
  }, [filteredPages, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedPages.length / PAGE_SIZE));
  const pagedPages: CROPage[] = sortedPages.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const kpis = useMemo(() => {
    const pages = filteredPages;
    if (pages.length === 0) return null;

    const totalSessionsCurr = pages.reduce((a, p) => a + p.currPeriod.sessions, 0);
    const totalSessionsPrev = pages.reduce((a, p) => a + p.prevPeriod.sessions, 0);
    const sessionsDelta = totalSessionsPrev > 0
      ? ((totalSessionsCurr - totalSessionsPrev) / totalSessionsPrev) * 100
      : null;

    const avgBounceCurr = pages.reduce((a, p) => a + p.currPeriod.bounceRate, 0) / pages.length;
    const avgBouncePrev = pages.reduce((a, p) => a + p.prevPeriod.bounceRate, 0) / pages.length;
    const bounceDelta = avgBouncePrev > 0 ? avgBounceCurr - avgBouncePrev : null;

    const avgTimeCurr = pages.reduce((a, p) => a + p.currPeriod.avgTimeSec, 0) / pages.length;
    const avgTimePrev = pages.reduce((a, p) => a + p.prevPeriod.avgTimeSec, 0) / pages.length;
    const timeDelta = avgTimePrev > 0 ? avgTimeCurr - avgTimePrev : null;

    const highPriority = pages.filter((p) => p.priority === 'High').length;
    const withCampaign = pages.filter(
      (p) => p.campaignCoverage && p.campaignCoverage.toLowerCase() !== 'no' && p.campaignCoverage !== '',
    ).length;

    return {
      totalSessionsCurr,
      totalSessionsPrev,
      sessionsDelta,
      avgBounceCurr,
      avgBouncePrev,
      bounceDelta,
      avgTimeCurr,
      avgTimePrev,
      timeDelta,
      highPriority,
      withCampaign,
      total: pages.length,
    };
  }, [filteredPages]);

  return { activeSheet, allPages, categories, owners, priorities, filteredPages, sortedPages, pagedPages, totalPages, kpis };
}
