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
    <div className="pointer-events-auto flex flex-col gap-2.5 rounded-lg border border-slate-700/80 bg-slate-950/90 p-3 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="flex items-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold tracking-wider text-cyan-100 uppercase transition hover:bg-cyan-500/30"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : explodeProgress >= 0.99 ? 'Replay' : 'Play Explode'}</span>
          </button>

          <button
            type="button"
            onClick={onRestore}
            className="flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Assembly</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleLabels}
            className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition ${
              showLabels
                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Part Labels</span>
          </button>

          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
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
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
        />
        <div className="flex flex-wrap justify-between gap-1 text-[10px] text-slate-400">
          {SEQUENCE_STEPS.map((st) => (
            <button
              key={st.label}
              type="button"
              onClick={() => onChangeProgress(st.at)}
              className={`rounded px-1.5 py-0.5 transition hover:text-cyan-200 ${
                Math.abs(explodeProgress - st.at) < 0.08 ? 'text-cyan-300 font-semibold' : ''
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
