import type { HealthStatus } from '../../types/component';

export const HEALTH_STYLE_MAP: Record<
  HealthStatus,
  {
    label: string;
    shortText: string;
    hex: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  GREEN: {
    label: 'Healthy',
    shortText: 'OK',
    hex: '#059669',
    badgeClass: 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]',
    dotClass: 'bg-[#059669]',
  },
  AMBER: {
    label: 'Needs Attention',
    shortText: 'WARN',
    hex: '#d97706',
    badgeClass: 'bg-[#fffbeb] text-[#92400e] border-[#fcd34d]',
    dotClass: 'bg-[#d97706]',
  },
  RED: {
    label: 'Replacement Recommended',
    shortText: 'CRIT',
    hex: '#dc2626',
    badgeClass: 'bg-[#fef2f2] text-[#991b1b] border-[#fca5a5]',
    dotClass: 'bg-[#dc2626]',
  },
  GREY: {
    label: 'Not Inspected',
    shortText: 'N/I',
    hex: '#64748b',
    badgeClass: 'bg-[#f1f5f9] text-[#334155] border-[#cbd5e1]',
    dotClass: 'bg-[#64748b]',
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
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold tracking-wide uppercase tabular-nums ${style.badgeClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dotClass}`} />
      <span>{compact ? style.shortText : style.label}</span>
      {percentage !== null && percentage !== undefined && (
        <span className="font-mono text-xs opacity-90">· {percentage}%</span>
      )}
    </span>
  );
}
