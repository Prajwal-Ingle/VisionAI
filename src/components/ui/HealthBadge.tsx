import type { HealthStatus } from '../../types/component';

export const HEALTH_STYLE_MAP: Record<
  HealthStatus,
  {
    label: string;
    shortText: string;
    hex: string;
    darkTextClass: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  GREEN: {
    label: 'Healthy',
    shortText: 'OK',
    hex: '#10b981',
    darkTextClass: 'text-[#34d399]',
    badgeClass: 'bg-[#10b981]/15 text-[#34d399] border-[#10b981]/35',
    dotClass: 'bg-[#34d399]',
  },
  AMBER: {
    label: 'Needs Attention',
    shortText: 'WARN',
    hex: '#f59e0b',
    darkTextClass: 'text-[#fbbf24]',
    badgeClass: 'bg-[#f59e0b]/15 text-[#fbbf24] border-[#f59e0b]/40',
    dotClass: 'bg-[#fbbf24]',
  },
  RED: {
    label: 'Replacement Recommended',
    shortText: 'CRIT',
    hex: '#ef4444',
    darkTextClass: 'text-[#f87171]',
    badgeClass: 'bg-[#ef4444]/15 text-[#f87171] border-[#ef4444]/40',
    dotClass: 'bg-[#f87171]',
  },
  GREY: {
    label: 'Not Inspected',
    shortText: 'N/I',
    hex: '#64748b',
    darkTextClass: 'text-[#94a3b8]',
    badgeClass: 'bg-[#272b34] text-[#cbd5e1] border-[#3b414f]',
    dotClass: 'bg-[#94a3b8]',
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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-bold tracking-wide whitespace-nowrap uppercase tabular-nums ${style.badgeClass}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${style.dotClass}`} />
      <span>{compact ? style.shortText : style.label}</span>
      {percentage !== null && percentage !== undefined && (
        <span className="font-mono text-xs whitespace-nowrap opacity-95">· {percentage}%</span>
      )}
    </span>
  );
}
