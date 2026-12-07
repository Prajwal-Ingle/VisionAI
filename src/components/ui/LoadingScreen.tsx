import { Cpu } from 'lucide-react';

interface LoadingScreenProps {
  label?: string;
  progress?: number;
}

export function LoadingScreen({
  label = 'Initializing 3D Vehicle Workshop Twin...',
  progress,
}: LoadingScreenProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0b0c0e] p-6 text-center text-white">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#272b34] bg-[#15171c] text-[#f97316]">
        <Cpu className="h-6 w-6" />
      </div>
      <div className="space-y-2">
        <p className="font-mono text-xs font-semibold tracking-wider text-[#d4d4d8] uppercase">
          {label}
        </p>
        {typeof progress === 'number' && (
          <div className="mx-auto h-1.5 w-48 overflow-hidden rounded bg-[#272b34]">
            <div
              className="h-full bg-[#f97316] transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
