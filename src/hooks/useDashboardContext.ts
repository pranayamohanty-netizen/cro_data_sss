import { useContext } from 'react';
import { DashboardContext, type DashboardContextValue } from '../context/DashboardContext';

export function useDashboardContext(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboardContext must be used within DashboardProvider');
  return ctx;
}
