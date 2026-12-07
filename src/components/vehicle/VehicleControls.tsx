import { Box, Eye, EyeOff, MonitorOff, RotateCcw, RefreshCw } from 'lucide-react';
import type { CameraPreset } from '../../store/useAutoPilotStore';

interface VehicleControlsProps {
  activePreset: CameraPreset;
  autoRotate: boolean;
  showLabels: boolean;
  liteMode: boolean;
  onSelectPreset: (preset: CameraPreset) => void;
  onToggleAutoRotate: () => void;
  onToggleLabels: () => void;
  onToggleLiteMode: () => void;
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
  liteMode,
  onSelectPreset,
  onToggleAutoRotate,
  onToggleLabels,
  onToggleLiteMode,
}: VehicleControlsProps) {
  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0b0c0e]/92 px-3 py-2 text-white">
      <div className="flex flex-wrap items-center gap-1">
        {!liteMode &&
          PRESETS.map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPreset(p.id)}
                className={`flex min-h-[36px] items-center gap-1 rounded-full px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors ${
                  active
                    ? 'bg-[#f97316] text-[#111418]'
                    : 'text-[#d4d4d8] hover:bg-[#15171c] hover:text-white'
                }`}
              >
                {p.id === 'hero' && <RotateCcw className="h-3.5 w-3.5" />}
                <span>{p.label}</span>
              </button>
            );
          })}
      </div>

      <div className="flex items-center gap-1.5">
        {!liteMode && (
          <>
            <button
              type="button"
              aria-label={showLabels ? 'Hide 3D hotspot labels' : 'Show 3D hotspot labels'}
              aria-pressed={showLabels}
              onClick={onToggleLabels}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                showLabels
                  ? 'border-[#f97316] bg-[#f97316]/15 text-[#fb923c]'
                  : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8] hover:border-[#3b414f]'
              }`}
              title="Toggle 3D Hotspot Labels"
            >
              {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Labels</span>
            </button>

            <button
              type="button"
              aria-label={autoRotate ? 'Disable auto-rotation' : 'Enable auto-rotation'}
              aria-pressed={autoRotate}
              onClick={onToggleAutoRotate}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                autoRotate
                  ? 'border-[#f97316] bg-[#f97316]/15 text-[#fb923c]'
                  : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8] hover:border-[#3b414f]'
              }`}
              title="Toggle Auto-Rotation"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Auto-Orbit</span>
            </button>
          </>
        )}

        <button
          type="button"
          aria-label={liteMode ? 'Switch to 3D View' : 'Switch to 2D Lite schematic'}
          aria-pressed={liteMode}
          onClick={onToggleLiteMode}
          className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
            liteMode
              ? 'border-[#34d399]/50 bg-[#10b981]/15 text-[#34d399]'
              : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8] hover:border-[#f97316]'
          }`}
          title="Switch between 3D WebGL view and lightweight 2D schematic"
        >
          {liteMode ? <Box className="h-3.5 w-3.5" /> : <MonitorOff className="h-3.5 w-3.5" />}
          <span>{liteMode ? '3D View' : '2D Lite'}</span>
        </button>
      </div>
    </div>
  );
}
