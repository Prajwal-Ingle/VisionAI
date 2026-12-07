import { Pause, Play, RotateCcw, Tag } from 'lucide-react';

interface AssemblyControlsProps {
  explodeProgress: number;
  isPlaying: boolean;
  showLabels: boolean;
  onChangeProgress: (val: number) => void;
  onTogglePlay: () => void;
  onRestore: () => void;
  onToggleLabels: () => void;
}

const SEQUENCE_STEPS = [
  { at: 0.0, label: 'Assembled' },
  { at: 0.25, label: '1. Hub & Axle' },
  { at: 0.48, label: '2. Disc & Spacers' },
  { at: 0.68, label: '3. Bracket' },
  { at: 0.84, label: '4. Caliper' },
  { at: 1.0, label: '5. Pads & Bolts' },
];

export function AssemblyControls({
  explodeProgress,
  isPlaying,
  showLabels,
  onChangeProgress,
  onTogglePlay,
  onRestore,
  onToggleLabels,
}: AssemblyControlsProps) {
  const pct = Math.round(explodeProgress * 100);

  return (
    <div className="pointer-events-auto flex flex-col gap-2.5 rounded-xl border border-[#272b34] bg-[#0b0c0e]/92 p-3 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="flex items-center gap-1.5 rounded-full bg-[#f97316] px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-[#111418] uppercase transition hover:bg-[#ea580c]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : explodeProgress >= 0.99 ? 'Replay' : 'Play Explode'}</span>
          </button>

          <button
            type="button"
            onClick={onRestore}
            className="flex items-center gap-1.5 rounded-full border border-[#272b34] bg-[#15171c] px-3 py-1.5 text-xs font-bold text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleLabels}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
              showLabels
                ? 'border-[#f97316] bg-[#f97316]/15 text-[#fb923c]'
                : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Labels</span>
          </button>

          <span className="font-mono text-xs font-bold text-[#fbbf24] tabular-nums">
            Separation: {pct}%
          </span>
        </div>
      </div>

      {/* Exploded View Progress Slider */}
      <div className="space-y-1.5">
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          aria-label="Exploded-view separation progress"
          onChange={(e) => onChangeProgress(Number(e.target.value) / 100)}
          className="h-1.5 w-full cursor-pointer appearance-none rounded bg-[#272b34] accent-[#f97316]"
        />
        <div className="flex flex-wrap justify-between gap-1 text-xs text-[#9ca3af]">
          {SEQUENCE_STEPS.map((st) => (
            <button
              key={st.label}
              type="button"
              onClick={() => onChangeProgress(st.at)}
              className={`rounded px-1.5 py-0.5 transition hover:text-white ${
                Math.abs(explodeProgress - st.at) < 0.08
                  ? 'bg-[#f97316]/20 font-bold text-[#fb923c]'
                  : ''
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
