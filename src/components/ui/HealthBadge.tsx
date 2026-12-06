import type { HealthStatus } from '../../types/component';

export const HEALTH_STYLE_MAP: Record<
  HealthStatus,
  {
    label: string;
    shortText: string;
    hex: string;
    badgeClass: string;
    dotClass: string;
    ringClass: string;
  }
> = {
  GREEN: {
    label: 'Healthy',
    shortText: 'OK',
    hex: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    dotClass: 'bg-emerald-400 shadow-[0_0_8px_#10b981]',
    ringClass: 'ring-emerald-500/40',
  },
  AMBER: {
    label: 'Needs Attention',
    shortText: 'WARN',
    hex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dotClass: 'bg-amber-400 shadow-[0_0_10px_#f59e0b]',
    ringClass: 'ring-amber-500/40',
  },
  RED: {
    label: 'Replacement Recommended',
    shortText: 'CRIT',
    hex: '#ef4444',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/45',
    dotClass: 'bg-rose-500 shadow-[0_0_12px_#ef4444]',
    ringClass: 'ring-rose-500/45',
  },
  GREY: {
    label: 'Not Inspected',
    shortText: 'N/A',
    hex: '#64748b',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
    dotClass: 'bg-slate-400',
    ringClass: 'ring-slate-500/30',
  },
};

interface HealthBadgeProps {
  status: HealthStatus;
  percentage?: number | null;
  compact?: boolean;
}

export function HealthBadge({ status, percentage, compact = false }: HealthBadgeProps) {
  const style = HEALTH_STYLE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase tabular-nums ${style.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`} />
      <span>{compact ? style.shortText : style.label}</span>
      {percentage !== null && percentage !== undefined && (
        <span className="font-mono text-[10px] opacity-90">· {percentage}%</span>
      )}
    </span>
  );
}
