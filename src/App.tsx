import { useEffect } from 'react';
import { Cpu, RotateCcw, Sparkles } from 'lucide-react';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { MechanicDashboard } from './components/mechanic/MechanicDashboard';
import { RoleSwitcher } from './components/ui/RoleSwitcher';
import { useAutoPilotStore } from './store/useAutoPilotStore';

export function App() {
  const role = useAutoPilotStore((s) => s.role);
  const setRole = useAutoPilotStore((s) => s.setRole);
  const resetDemoData = useAutoPilotStore((s) => s.resetDemoData);
  const lastActionToast = useAutoPilotStore((s) => s.lastActionToast);
  const clearToast = useAutoPilotStore((s) => s.clearToast);

  useEffect(() => {
    if (!lastActionToast) return;
    const timer = setTimeout(() => clearToast(), 4200);
    return () => clearTimeout(timer);
  }, [lastActionToast, clearToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[#07090d] text-slate-100">
      {/* Persistent Top Engineering Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#07090d]/95 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
          {/* Brand & Demo Badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.18)]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-bold tracking-tight text-white">
                  AUTOPILOT AI
                </h1>
                <span className="rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                  Demo Mode
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                3D Vehicle Digital Twin &amp; Workshop Synchronization Platform
              </p>
            </div>
          </div>

          {/* Persistent Role Switcher & Demo Reset */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden items-center gap-1 font-mono text-[10px] text-slate-400 uppercase md:inline-flex">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              <span>Shared Vehicle State</span>
            </span>

            <RoleSwitcher role={role} onChange={setRole} />

            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
              title="Reset LocalStorage demo data back to initial inspection state"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Live Sync Toast */}
      {lastActionToast && (
        <div className="fixed right-4 bottom-4 z-50 rounded-lg border border-cyan-400/50 bg-slate-950/95 px-4 py-2.5 text-xs font-medium text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.25)] backdrop-blur-md">
          {lastActionToast}
        </div>
      )}

      {/* Main Role Workspace */}
      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col transition-opacity duration-200">
        {role === 'CUSTOMER' ? <CustomerDashboard /> : <MechanicDashboard />}
      </main>
    </div>
  );
}

export default App;
