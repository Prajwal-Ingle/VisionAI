import { User, Wrench } from 'lucide-react';
import type { UserRole } from '../../types/vehicle';

interface RoleSwitcherProps {
  role: UserRole;
  onChange: (role: UserRole) => void;
}

export function RoleSwitcher({ role, onChange }: RoleSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Demo Role Switcher"
      className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-950/90 p-0.5 shadow-inner"
    >
      <button
        type="button"
        onClick={() => onChange('CUSTOMER')}
        className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
          role === 'CUSTOMER'
            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.18)]'
            : 'text-slate-400 hover:text-slate-200 border border-transparent'
        }`}
      >
        <User className="h-3.5 w-3.5" />
        <span>Customer</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('MECHANIC')}
        className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
          role === 'MECHANIC'
            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45 shadow-[0_0_16px_rgba(245,158,11,0.18)]'
            : 'text-slate-400 hover:text-slate-200 border border-transparent'
        }`}
      >
        <Wrench className="h-3.5 w-3.5" />
        <span>Mechanic</span>
      </button>
    </div>
  );
}
