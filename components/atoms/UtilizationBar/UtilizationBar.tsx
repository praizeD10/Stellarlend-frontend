import React from 'react';
import { useMarkets } from '@/hooks/useMarkets';

export interface UtilizationBarProps {
  asset: string;
}

export function UtilizationBar({ asset }: UtilizationBarProps) {
  const markets = useMarkets();

  if (markets === null) {
    return <div data-testid={`utilization-loading-${asset}`} className="h-4 w-16 bg-slate-800 animate-pulse rounded" />;
  }

  const marketData = markets.find((m) => m.asset === asset);

  if (!marketData || typeof marketData.utilization !== 'number') {
    return <div data-testid={`utilization-missing-${asset}`} className="text-xs text-slate-500">N/A</div>;
  }

  const utilization = Math.max(0, Math.min(100, marketData.utilization * 100));

  return (
    <div className="flex items-center gap-2" data-testid={`utilization-bar-${asset}`}>
      <div className="w-16 h-2 bg-slate-800 rounded overflow-hidden">
        <div className="h-full bg-blue-500" style={{ width: `${utilization}%` }} />
      </div>
      <span className="text-xs font-mono">{utilization.toFixed(1)}%</span>
    </div>
  );
}
