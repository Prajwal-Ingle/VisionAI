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
      aria-label="Portal Switcher"
      className="inline-flex items-center rounded-lg border border-[#272b34] bg-[#15171c] p-0.5"
    >
      <button
        type="button"
        onClick={() => onChange('CUSTOMER')}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-extrabold tracking-wide uppercase transition-colors duration-150 ${
          role === 'CUSTOMER'
            ? 'bg-[#f97316] text-[#111418]'
            : 'text-[#9ca3af] hover:text-white'
        }`}
      >
        <User className="h-3.5 w-3.5" />
        <span>Customer</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('MECHANIC')}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-extrabold tracking-wide uppercase transition-colors duration-150 ${
          role === 'MECHANIC'
            ? 'bg-[#fbbf24] text-[#111418]'
            : 'text-[#9ca3af] hover:text-white'
        }`}
      >
        <Wrench className="h-3.5 w-3.5" />
        <span>Mechanic</span>
      </button>
    </div>
  );
}
