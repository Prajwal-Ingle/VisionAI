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
    <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/70 bg-slate-950/85 px-2.5 py-2 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-1">
        {PRESETS.map((p) => {
          const active = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPreset(p.id)}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase transition ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              {p.id === 'hero' && <RotateCcw className="h-3 w-3" />}
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleLabels}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition ${
            showLabels
              ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
          }`}
          title="Toggle 3D Hotspot Labels"
        >
          {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">Labels</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoRotate}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition ${
            autoRotate
              ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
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
