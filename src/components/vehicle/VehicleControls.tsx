import { Eye, EyeOff, RotateCcw, RefreshCw } from 'lucide-react';
import type { CameraPreset } from '../../store/useAutoPilotStore';

interface VehicleControlsProps {
  activePreset: CameraPreset;
  autoRotate: boolean;
  showLabels: boolean;
  onSelectPreset: (preset: CameraPreset) => void;
  onToggleAutoRotate: () => void;
  onToggleLabels: () => void;
}

const PRESETS: { id: Exclude<CameraPreset, 'focus'>; label: string }[] = [
  { id: 'hero', label: 'Reset' },
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'top', label: 'Top' },
];

export function VehicleControls({
  activePreset,
  autoRotate,
  showLabels,
  onSelectPreset,
  onToggleAutoRotate,
  onToggleLabels,
}: VehicleControlsProps) {
  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded bg-white/95 px-2.5 py-2 backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-1">
        {PRESETS.map((p) => {
          const active = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPreset(p.id)}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold tracking-wide uppercase transition-colors ${
                active
                  ? 'bg-[#15181c] text-white'
                  : 'text-[#3d434d] hover:bg-[#eae7e0] hover:text-[#15181c]'
              }`}
            >
              {p.id === 'hero' && <RotateCcw className="h-3.5 w-3.5" />}
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleLabels}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
            showLabels
              ? 'border-[#1d4ed8] bg-[#eff4ff] text-[#1e3a8a]'
              : 'border-[#b8b3a6] bg-white text-[#3d434d] hover:border-[#15181c]'
          }`}
          title="Toggle 3D Hotspot Labels"
        >
          {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">Labels</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoRotate}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
            autoRotate
              ? 'border-[#1d4ed8] bg-[#eff4ff] text-[#1e3a8a]'
              : 'border-[#b8b3a6] bg-white text-[#3d434d] hover:border-[#15181c]'
          }`}
          title="Toggle Auto-Rotation"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Auto-Orbit</span>
        </button>
      </div>
    </div>
  );
}
