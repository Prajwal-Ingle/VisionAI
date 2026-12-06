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
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#eef0f3] p-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#b8b3a6] bg-white text-[#1d4ed8]">
        <Cpu className="h-6 w-6 animate-pulse" />
      </div>
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold tracking-wider text-[#15181c] uppercase">
          {label}
        </p>
        {typeof progress === 'number' && (
          <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-[#d6d2c7]">
            <div
              className="h-full bg-[#1d4ed8] transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
