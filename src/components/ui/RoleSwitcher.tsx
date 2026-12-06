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
      className="inline-flex items-center rounded-md border border-[#adb5c2] bg-[#e3e6ec] p-0.5"
    >
      <button
        type="button"
        onClick={() => onChange('CUSTOMER')}
        className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors duration-150 ${
          role === 'CUSTOMER'
            ? 'bg-[#1d4ed8] text-white shadow-xs'
            : 'text-[#3d434d] hover:text-[#15181c]'
        }`}
      >
        <User className="h-3.5 w-3.5" />
        <span>Customer</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('MECHANIC')}
        className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors duration-150 ${
          role === 'MECHANIC'
            ? 'bg-[#b45309] text-white shadow-xs'
            : 'text-[#3d434d] hover:text-[#15181c]'
        }`}
      >
        <Wrench className="h-3.5 w-3.5" />
        <span>Mechanic</span>
      </button>
    </div>
  );
}
