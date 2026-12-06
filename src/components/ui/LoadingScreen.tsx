import { Cpu } from 'lucide-react';

interface LoadingScreenProps {
  label?: string;
  progress?: number;
}

export function LoadingScreen({
  label = 'Initializing 3D Vehicle Digital Twin...',
  progress,
}: LoadingScreenProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#080b11]/90 p-6 text-center">
      <div className="relative flex h-12 w-12 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
        <Cpu className="h-6 w-6 animate-pulse" />
      </div>
      <div className="space-y-1">
        <p className="font-mono text-xs tracking-wider text-cyan-200 uppercase">{label}</p>
        {typeof progress === 'number' && (
          <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
