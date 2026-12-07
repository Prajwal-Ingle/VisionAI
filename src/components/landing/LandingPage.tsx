import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc,
  Gauge,
  Handshake,
  Laptop,
  Layers,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  Star,
  UserCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import SplitText from '@/components/SplitText';
import CountUp from '@/components/CountUp';
import {
  BRAND_STRINGS,
  COMPREHENSIVE_SERVICES,
  FEATURED_SPOTLIGHT_QUOTES,
  INTERACTIVE_3D_COPY,
  WHY_CHOOSE_US_PILLARS,
  WORKSHOP_TESTIMONIALS,
  WORKSHOP_TRUST_STATS,
  type ServiceCardSpec,
} from '@/data/workshopStrings';
import { WorkshopFooter } from '@/components/ui/WorkshopFooter';
import { useAutoPilotStore } from '@/store/useAutoPilotStore';
import { computeVehicleHealthSummary } from '@/utils/aiRecommendationEngine';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface LandingPageProps {
  onEnterCustomer: () => void;
  onEnterMechanic: () => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'interactive-3d', label: '3D Workshop' },
  { id: 'why-choose-us', label: 'About' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
] as const;

function renderServiceIcon(iconKey: ServiceCardSpec['iconKey']) {
  switch (iconKey) {
    case 'engine':
      return <Settings className="h-7 w-7 text-[#f97316]" />;
    case 'brake':
      return <Disc className="h-7 w-7 text-[#f97316]" />;
    case 'tyres':
      return <Gauge className="h-7 w-7 text-[#f97316]" />;
    case 'suspension':
      return <Activity className="h-7 w-7 text-[#f97316]" />;
    case 'diagnostics':
      return <Laptop className="h-7 w-7 text-[#f97316]" />;
  }
}

function renderPillarIcon(iconKey: (typeof WHY_CHOOSE_US_PILLARS)[number]['iconKey']) {
  switch (iconKey) {
    case 'pricing':
      return <ShieldCheck className="h-6 w-6 text-[#f97316]" />;
    case 'mechanics':
      return <Wrench className="h-6 w-6 text-[#f97316]" />;
    case 'updates':
      return <Clock className="h-6 w-6 text-[#f97316]" />;
    case 'customer':
      return <Handshake className="h-6 w-6 text-[#f97316]" />;
  }
}

export function LandingPage({ onEnterCustomer, onEnterMechanic }: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const garageVehicles = useAutoPilotStore((s) => s.garageVehicles);
  const switchVehicleKind = useAutoPilotStore((s) => s.switchVehicleKind);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const startServiceBooking = useAutoPilotStore((s) => s.startServiceBooking);
  const openComponentTelemetry = useAutoPilotStore((s) => s.openComponentTelemetry);

  const bikeVehicle = garageVehicles.bike;
  const carVehicle = garageVehicles.car;
  const bikeSummary = computeVehicleHealthSummary(bikeVehicle);
  const carSummary = computeVehicleHealthSummary(carVehicle);

  const [activeHotspotId, setActiveHotspotId] = useState<string>('front-brake');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeFeatured =
    FEATURED_SPOTLIGHT_QUOTES[featuredIndex] ?? FEATURED_SPOTLIGHT_QUOTES[0];
  const inspectedCarComp =
    carVehicle.components.find((c) => c.id === activeHotspotId) ?? carVehicle.components[0];

  // Track visible band for header nav indicator
  useEffect(() => {
    const ids = NAV_LINKS.map((n) => n.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Lenis + GSAP ScrollTrigger smooth scroll
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.service-card-reveal', {
          y: 20,
          duration: 0.55,
          stagger: 0.07,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '#services',
            start: 'top 86%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const handleBookService = (packageName?: string, componentId?: string) => {
    startServiceBooking(packageName, componentId);
    onEnterCustomer();
  };

  const handleInspectServiceCard = (componentId: string) => {
    openComponentTelemetry(componentId);
    onEnterCustomer();
  };

  const handleHotspotInteraction = (hotspotId: string, componentId: string) => {
    if (activeHotspotId !== hotspotId) {
      setActiveHotspotId(hotspotId);
      return;
    }
    selectComponent(componentId);
    onEnterCustomer();
  };

  return (
    <div ref={rootRef} className="flex min-h-screen flex-col bg-[#0b0c0e] text-white">
      {/* Top Dark Workshop Header */}
      <header className="sticky top-0 z-40 border-b border-[#272b34] bg-[#0b0c0e]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          {/* Brand Logo + Tagline */}
          <a href="#home" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f97316] text-[#111418]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display block text-lg leading-tight font-extrabold text-white">
                {BRAND_STRINGS.name}
              </span>
              <span className="block text-xs text-[#9ca3af]">{BRAND_STRINGS.tagline}</span>
            </div>
          </a>

          {/* Navigation Links */}
          <nav aria-label="Primary" className="hidden items-center gap-6 text-xs font-semibold lg:flex">
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`pb-1 transition ${
                    active
                      ? 'border-b-2 border-[#f97316] text-white'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Portal Actions + Mobile Drawer Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEnterMechanic}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#f59e0b]/45 bg-[#15171c] px-3.5 py-2 text-xs font-bold text-[#fbbf24] transition hover:border-[#fbbf24] hover:bg-[#1b1e25]"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{BRAND_STRINGS.mechanicPortalLabel}</span>
              <span className="sm:hidden">Mechanic</span>
            </button>

            <button
              type="button"
              onClick={() => handleBookService()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f97316] px-4 py-2 text-xs font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
            >
              <span>{BRAND_STRINGS.primaryCta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#272b34] bg-[#15171c] text-white lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Section Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile sections"
            className="mx-auto mt-3 flex max-w-[1440px] flex-wrap items-center gap-2 border-t border-[#272b34] pt-3 lg:hidden"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-full border border-[#272b34] bg-[#15171c] px-3.5 py-1.5 text-xs font-semibold text-[#d4d4d8]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnterCustomer();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#f97316]/50 bg-[#15171c] px-3.5 py-1.5 text-xs font-bold text-[#fb923c]"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{BRAND_STRINGS.customerPortalLabel}</span>
            </button>
          </nav>
        )}
      </header>

      <main className="flex flex-1 flex-col">
        {/* Band 1: Full-Bleed Dark Workshop Hero */}
        <section
          id="home"
          className="relative overflow-hidden border-b border-[#272b34] bg-[#0b0c0e]"
        >
          {/* Background Workshop Vehicle Photo (Car + Bike) */}
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/hero-workshop.webp"
              alt="Sleek black sedan and naked street motorcycle inside dark automotive workshop bay"
              className="h-full w-full object-cover object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c0e] via-[#0b0c0e]/88 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e] via-transparent to-[#0b0c0e]/40" />
          </div>

          <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-5xl lg:text-6xl">
                <SplitText
                  tag="span"
                  text={BRAND_STRINGS.heroHeadlinePrefix}
                  splitType="words"
                  trigger="load"
                  effect="rise"
                  delay={35}
                  duration={0.55}
                  textAlign="left"
                  className="inline"
                />{' '}
                <span className="italic text-[#fb923c]">
                  {BRAND_STRINGS.heroHeadlineHighlight}
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#d4d4d8] [text-wrap:pretty]">
                {BRAND_STRINGS.heroSubtitle}
              </p>

              {/* Context Badge */}
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#272b34] bg-[#15171c]/90 px-3.5 py-1.5 text-xs font-semibold text-[#d4d4d8]">
                <Zap className="h-3.5 w-3.5 text-[#f97316]" />
                <span>{BRAND_STRINGS.workshopBadge}</span>
              </div>

              {/* Primary CTAs — Focused Hierarchy (<= 4 Actions in Hero) */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  id="primary-customer-cta"
                  type="button"
                  onClick={onEnterCustomer}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#f97316] px-6 py-3 text-sm font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Enter {BRAND_STRINGS.customerPortalLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  id="primary-mechanic-cta"
                  type="button"
                  onClick={onEnterMechanic}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#fbbf24]/55 bg-[#15171c]/95 px-5 py-3 text-sm font-bold text-[#fbbf24] transition hover:border-[#fbbf24] hover:bg-[#1b1e25]"
                >
                  <Wrench className="h-4 w-4" />
                  <span>{BRAND_STRINGS.mechanicPortalLabel}</span>
                </button>

                <a
                  href="#interactive-3d"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#3b414f] bg-[#15171c]/90 px-5 py-3 text-sm font-bold text-white transition hover:border-[#f97316]"
                >
                  <Layers className="h-4 w-4 text-[#f97316]" />
                  <span>{BRAND_STRINGS.secondaryCta}</span>
                </a>
              </div>

              {/* Bottom Trust Metrics Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#272b34] pt-6">
                {WORKSHOP_TRUST_STATS.map((stat) => (
                  <div key={stat.id} className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15171c] text-[#f97316]">
                      {stat.iconKey === 'bike-car' ? (
                        <Car className="h-4 w-4" />
                      ) : stat.iconKey === 'star' ? (
                        <Star className="h-4 w-4 fill-[#f97316]" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-display text-sm font-extrabold text-white tabular-nums">
                        {stat.value}
                      </p>
                      <p className="text-xs text-[#9ca3af]">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Comprehensive Vehicle Care (5 Interactive Workshop Services) */}
        <section id="services" className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#272b34] pb-5">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
                Comprehensive Vehicle Care
              </h2>
              <p className="mt-1.5 text-sm text-[#9ca3af] [text-wrap:pretty]">
                Click any workshop discipline below to open its component wear status in Customer
                Garage.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleBookService()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#272b34] bg-[#15171c] px-5 py-2.5 text-xs font-bold text-white transition hover:border-[#f97316] hover:text-[#fb923c]"
            >
              <span>{BRAND_STRINGS.primaryCta} Slot</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {COMPREHENSIVE_SERVICES.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleInspectServiceCard(svc.componentId)}
                className="service-card-reveal forge-card-hover flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-xl px-5 py-7 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#272b34] bg-[#101216]">
                  {renderServiceIcon(svc.iconKey)}
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white">{svc.title}</p>
                  <p className="mt-0.5 text-xs text-[#9ca3af]">{svc.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Band 3: Explore Your Vehicle in 3D (Interactive X-Ray Vehicle Cutaway + Fleet Health) */}
        <section
          id="interactive-3d"
          className="border-y border-[#272b34] bg-[#0e1013] px-4 py-14 sm:px-6"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Copy & Live Fleet Scores */}
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
                {INTERACTIVE_3D_COPY.headingLead}{' '}
                <span className="text-[#fb923c]">{INTERACTIVE_3D_COPY.headingAccent}</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#d4d4d8] [text-wrap:pretty]">
                {INTERACTIVE_3D_COPY.description}
              </p>

              {/* Live Fleet Demo Telemetry Strip (Bike + Car Health Scores) */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    switchVehicleKind('bike');
                    onEnterCustomer();
                  }}
                  className="forge-card-hover flex min-h-[60px] items-center justify-between rounded-xl px-4 py-3 text-left"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fb923c]">
                      <Bike className="h-3.5 w-3.5" />
                      Bike Bay
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-white">{bikeVehicle.model}</p>
                  </div>
                  <span className="font-pit text-2xl font-extrabold text-[#34d399] tabular-nums">
                    <CountUp
                      from={Math.max(0, bikeSummary.overallScore - 2)}
                      to={bikeSummary.overallScore}
                      suffix="%"
                      duration={0.25}
                      mode="roll"
                      trigger="load"
                      replayOnHover
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    switchVehicleKind('car');
                    onEnterCustomer();
                  }}
                  className="forge-card-hover flex min-h-[60px] items-center justify-between rounded-xl px-4 py-3 text-left"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fb923c]">
                      <Car className="h-3.5 w-3.5" />
                      Car Bay
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-white">{carVehicle.model}</p>
                  </div>
                  <span className="font-pit text-2xl font-extrabold text-[#34d399] tabular-nums">
                    <CountUp
                      from={Math.max(0, carSummary.overallScore - 2)}
                      to={carSummary.overallScore}
                      suffix="%"
                      duration={0.25}
                      mode="roll"
                      trigger="load"
                      replayOnHover
                    />
                  </span>
                </button>
              </div>

              {/* Selected 3D Part Preview Pill */}
              <div className="mt-4 rounded-xl border border-[#272b34] bg-[#15171c] p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{inspectedCarComp.name}</span>
                  <span className="font-mono font-bold text-[#fb923c] tabular-nums">
                    {inspectedCarComp.healthPercentage !== null
                      ? `${inspectedCarComp.healthPercentage}% Health`
                      : 'Not Inspected'}
                  </span>
                </div>
                <p className="mt-1 text-[#9ca3af] [text-wrap:pretty]">
                  {inspectedCarComp.recommendedAction}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleInspectServiceCard(inspectedCarComp.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#f97316] px-6 py-3 text-sm font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
                >
                  <span>{INTERACTIVE_3D_COPY.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right X-Ray 3D Wireframe Stage with Hotspots (tap first to preview, tap active or CTA to enter) */}
            <div className="relative overflow-hidden rounded-2xl border border-[#272b34] bg-[#0b0c0e] lg:col-span-7">
              <img
                src="/images/xray-chassis.webp"
                alt="3D X-ray wireframe diagnostic model highlighting engine, brakes, suspension, and tyres"
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />

              {INTERACTIVE_3D_COPY.hotspots.map((spot) => {
                const isSelected = activeHotspotId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onMouseEnter={() => setActiveHotspotId(spot.id)}
                    onFocus={() => setActiveHotspotId(spot.id)}
                    onClick={() => handleHotspotInteraction(spot.id, spot.componentId)}
                    aria-label={`${spot.label} diagnostic pin — click to ${isSelected ? 'open in workshop' : 'preview service health'}`}
                    className={`absolute z-10 inline-flex min-h-[40px] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                      isSelected
                        ? 'border-[#f97316] bg-[#15171c] text-white'
                        : 'border-[#3b414f] bg-[#101216]/90 text-[#e5e7eb] hover:border-[#f97316]'
                    }`}
                    style={{ left: spot.left, top: spot.top }}
                  >
                    <span>{spot.label}</span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#f97316] text-[#111418]">
                      <Plus className="h-3 w-3 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Band 4: Built for Your Peace of Mind + Featured Testimonial */}
        <section id="why-choose-us" className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left 4 Trust Pillars */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
                Built for Your Peace of Mind
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {WHY_CHOOSE_US_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="forge-card flex flex-col items-start gap-3 rounded-xl p-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#272b34] bg-[#101216]">
                      {renderPillarIcon(pillar.iconKey)}
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-white">{pillar.title}</p>
                      <p className="mt-0.5 text-xs text-[#9ca3af]">{pillar.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Featured Quote Card (distinct spotlight items, non-duplicated) */}
            <div className="forge-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <span className="font-display text-4xl leading-none font-extrabold text-[#f97316]">
                  “
                </span>
                <p className="mt-2 text-base leading-relaxed italic text-[#e5e7eb] [text-wrap:pretty]">
                  “{activeFeatured.quote}”
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#272b34] pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f97316]/50 bg-[#1b1e25] font-display text-xs font-extrabold text-[#fb923c]">
                    {activeFeatured.initials}
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {activeFeatured.name}
                    </p>
                    <div className="flex items-center gap-1 text-[#f97316]">
                      {Array.from({ length: activeFeatured.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3 w-3 fill-[#f97316]" />
                      ))}
                      <span className="ml-1 text-xs text-[#9ca3af]">
                        {activeFeatured.vehicle} (Sample)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setFeaturedIndex(
                        (prev) =>
                          (prev - 1 + FEATURED_SPOTLIGHT_QUOTES.length) %
                          FEATURED_SPOTLIGHT_QUOTES.length
                      )
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#272b34] bg-[#101216] text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() =>
                      setFeaturedIndex((prev) => (prev + 1) % FEATURED_SPOTLIGHT_QUOTES.length)
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#272b34] bg-[#101216] text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Sample Workshop Reviews */}
        <section
          id="reviews"
          className="mx-auto w-full max-w-[1440px] border-t border-[#272b34] px-4 py-12 sm:px-6"
        >
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Customer Service Highlights
            </h2>
            <p className="mt-1 text-xs text-[#9ca3af]">
              Illustrative demo feedback reflecting workshop inspection &amp; booking workflows
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {WORKSHOP_TESTIMONIALS.map((rev) => (
              <div key={rev.id} className="forge-card flex flex-col justify-between rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#272b34] bg-[#101216] font-display text-xs font-extrabold text-[#fb923c]">
                    {rev.initials}
                  </div>
                  <p className="text-xs leading-relaxed italic text-[#d4d4d8] [text-wrap:pretty]">
                    “{rev.quote}”
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#272b34] pt-3">
                  <span className="font-display text-xs font-bold text-white">{rev.name}</span>
                  <div className="flex items-center gap-0.5 text-[#f97316]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3 w-3 fill-[#f97316]" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Unified Footer */}
      <WorkshopFooter
        onGoHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onEnterCustomer={onEnterCustomer}
        onEnterMechanic={onEnterMechanic}
        onBookService={() => handleBookService()}
      />
    </div>
  );
}
