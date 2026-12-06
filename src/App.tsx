import { useEffect } from 'react';
import { Gauge, RotateCcw } from 'lucide-react';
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
    <div className="flex min-h-screen flex-col bg-[#eef0f3] text-[#14171c]">
      {/* Persistent Showroom / Service-Desk Header */}
      <header className="sticky top-0 z-30 border-b border-[#d0d5dd] bg-white/95 px-4 py-2.5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
          {/* Brand & Demo Badge */}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-md border text-white ${
                role === 'MECHANIC'
                  ? 'border-[#92400e] bg-[#b45309]'
                  : 'border-[#1e40af] bg-[#1d4ed8]'
              }`}
            >
              <Gauge className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-bold tracking-tight text-[#14171c]">
                  AUTOPILOT AI
                </h1>
                <span className="rounded bg-[#e3e6ec] px-2 py-0.5 font-mono text-xs font-semibold tracking-wider text-[#373e4a] uppercase">
                  Demo Mode
                </span>
              </div>
              <p className="text-xs text-[#525a67]">
                3D Vehicle Digital Twin &amp; Workshop Service Desk
              </p>
            </div>
          </div>

          {/* Persistent Role Switcher & Demo Reset */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden font-mono text-xs text-[#525a67] uppercase md:inline">
              Shared Vehicle State
            </span>

            <RoleSwitcher role={role} onChange={setRole} />

            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center gap-1.5 rounded-md border border-[#adb5c2] bg-white px-3 py-1.5 text-xs font-medium text-[#373e4a] transition hover:border-[#14171c] hover:text-[#14171c]"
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
        <div className="fixed right-4 bottom-4 z-50 rounded-md border border-[#15181c] bg-[#15181c] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {lastActionToast}
        </div>
      )}

      {/* Main Role Workspace */}
      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col transition-opacity duration-150">
        {role === 'CUSTOMER' ? <CustomerDashboard /> : <MechanicDashboard />}
      </main>
    </div>
  );
}

export default App;
