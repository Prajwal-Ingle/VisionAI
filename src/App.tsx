import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Car,
  RotateCcw,
  Settings,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { LandingPage } from './components/landing/LandingPage';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { WorkshopFooter } from './components/ui/WorkshopFooter';
import { BRAND_STRINGS } from './data/workshopStrings';
import { useAutoPilotStore } from './store/useAutoPilotStore';

const CustomerDashboard = lazy(() =>
  import('./components/customer/CustomerDashboard').then((m) => ({
    default: m.CustomerDashboard,
  }))
);

const MechanicDashboard = lazy(() =>
  import('./components/mechanic/MechanicDashboard').then((m) => ({
    default: m.MechanicDashboard,
  }))
);

type AppRoute = 'landing' | 'customer' | 'mechanic';

function readRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'landing';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path.startsWith('/customer') || hash.startsWith('#/customer')) return 'customer';
  if (path.startsWith('/mechanic') || hash.startsWith('#/mechanic')) return 'mechanic';
  return 'landing';
}

function pathForRoute(route: AppRoute): string {
  if (route === 'customer') return '/customer';
  if (route === 'mechanic') return '/mechanic';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => readRouteFromLocation());
  const [confirmReset, setConfirmReset] = useState(false);

  const activeVehicleKind = useAutoPilotStore((s) => s.activeVehicleKind);
  const switchVehicleKind = useAutoPilotStore((s) => s.switchVehicleKind);
  const setRole = useAutoPilotStore((s) => s.setRole);
  const startServiceBooking = useAutoPilotStore((s) => s.startServiceBooking);
  const resetDemoData = useAutoPilotStore((s) => s.resetDemoData);
  const lastActionToast = useAutoPilotStore((s) => s.lastActionToast);
  const clearToast = useAutoPilotStore((s) => s.clearToast);

  const navigate = useCallback(
    (next: AppRoute) => {
      if (next === 'customer') setRole('CUSTOMER');
      if (next === 'mechanic') setRole('MECHANIC');
      setRoute(next);
      const targetPath = pathForRoute(next);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
      window.scrollTo({ top: 0 });
    },
    [setRole]
  );

  useEffect(() => {
    if (route === 'customer') setRole('CUSTOMER');
    if (route === 'mechanic') setRole('MECHANIC');
  }, [route, setRole]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(readRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!lastActionToast) return;
    const timer = setTimeout(() => clearToast(), 4200);
    return () => clearTimeout(timer);
  }, [lastActionToast, clearToast]);

  useEffect(() => {
    if (!confirmReset) return;
    const timer = setTimeout(() => setConfirmReset(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmReset]);

  if (route === 'landing') {
    return (
      <LandingPage
        onEnterCustomer={() => navigate('customer')}
        onEnterMechanic={() => navigate('mechanic')}
      />
    );
  }

  const isMechanic = route === 'mechanic';

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetDemoData();
    setConfirmReset(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0c0e] text-white">
      {/* Dark Workshop Portal Header matching Landing Chrome */}
      <header className="sticky top-0 z-30 border-b border-[#272b34] bg-[#0b0c0e]/95 px-4 py-2.5 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
          {/* Brand & Portal Identity */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#272b34] bg-[#15171c] px-3.5 py-2 text-xs font-bold text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white"
              aria-label="Back to Workshop Home"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f97316] text-[#111418]">
              <Settings className="h-5 w-5" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  {BRAND_STRINGS.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase ${
                    isMechanic
                      ? 'bg-[#fbbf24] text-[#111418]'
                      : 'bg-[#f97316] text-[#111418]'
                  }`}
                >
                  {isMechanic ? (
                    <>
                      <Wrench className="h-3 w-3" />
                      {BRAND_STRINGS.mechanicPortalLabel}
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3 w-3" />
                      {BRAND_STRINGS.customerPortalLabel}
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-[#9ca3af]">
                {BRAND_STRINGS.tagline} ·{' '}
                {isMechanic
                  ? 'Certified Workshop · Inspections, Bay Queue, Parts & QC'
                  : 'Digital Garage · Comprehensive Vehicle Care & Service Booking'}
              </p>
            </div>
          </div>

          {/* Vehicle Kind Switcher (Bike / Car) & Portal Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Switch active vehicle type"
              className="flex items-center rounded-full border border-[#272b34] bg-[#15171c] p-0.5"
            >
              <button
                type="button"
                aria-pressed={activeVehicleKind === 'bike'}
                onClick={() => switchVehicleKind('bike')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeVehicleKind === 'bike'
                    ? 'bg-[#f97316] text-[#111418]'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                <Bike className="h-3.5 w-3.5" />
                <span>Bike</span>
              </button>
              <button
                type="button"
                aria-pressed={activeVehicleKind === 'car'}
                onClick={() => switchVehicleKind('car')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeVehicleKind === 'car'
                    ? 'bg-[#f97316] text-[#111418]'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                <Car className="h-3.5 w-3.5" />
                <span>Car</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate(isMechanic ? 'customer' : 'mechanic')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#272b34] bg-[#15171c] px-4 py-2 text-xs font-bold text-white transition hover:border-[#f97316]"
            >
              {isMechanic ? (
                <>
                  <UserCheck className="h-3.5 w-3.5 text-[#f97316]" />
                  <span>{BRAND_STRINGS.customerPortalLabel}</span>
                </>
              ) : (
                <>
                  <Wrench className="h-3.5 w-3.5 text-[#fbbf24]" />
                  <span>{BRAND_STRINGS.mechanicPortalLabel}</span>
                </>
              )}
            </button>

            {!isMechanic && (
              <button
                type="button"
                onClick={() => {
                  startServiceBooking();
                  navigate('customer');
                }}
                className="hidden min-h-[40px] items-center gap-1.5 rounded-full bg-[#f97316] px-4 py-2 text-xs font-extrabold text-[#111418] transition hover:bg-[#ea580c] sm:inline-flex"
              >
                <span>{BRAND_STRINGS.primaryCta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleResetClick}
              aria-label={confirmReset ? 'Click again to confirm resetting demo data' : 'Reset Demo Data'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                confirmReset
                  ? 'border-[#f87171] bg-[#f87171] text-[#111418]'
                  : 'border-[#272b34] bg-[#15171c] text-[#9ca3af] hover:border-[#3b414f] hover:text-white'
              }`}
              title="Reset LocalStorage demo data back to initial inspection state"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {confirmReset ? 'Confirm Reset?' : 'Reset Demo'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Live Sync Toast */}
      {lastActionToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 rounded-xl border border-[#f97316]/50 bg-[#15171c] px-4 py-2.5 font-mono text-xs font-semibold text-white"
        >
          {lastActionToast}
        </div>
      )}

      {/* Main Portal Workspace */}
      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col">
        <Suspense
          fallback={
            <LoadingScreen
              label={
                isMechanic ? 'Opening Mechanic Workshop Bay...' : 'Opening Customer Digital Garage...'
              }
            />
          }
        >
          {isMechanic ? <MechanicDashboard /> : <CustomerDashboard />}
        </Suspense>
      </main>

      {/* Unified Footer carrying Quick Links, Contact Info & Workshop Guarantee */}
      <WorkshopFooter
        onGoHome={() => navigate('landing')}
        onEnterCustomer={() => navigate('customer')}
        onEnterMechanic={() => navigate('mechanic')}
        onBookService={() => {
          startServiceBooking();
          navigate('customer');
        }}
      />
    </div>
  );
}

export default App;
