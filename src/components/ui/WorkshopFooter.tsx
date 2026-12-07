import { ArrowRight, Mail, MapPin, Phone, Settings, UserCheck, Wrench } from 'lucide-react';
import { BRAND_STRINGS, CONTACT_INFO } from '@/data/workshopStrings';

interface WorkshopFooterProps {
  onGoHome: () => void;
  onEnterCustomer: () => void;
  onEnterMechanic: () => void;
  onBookService?: () => void;
}

export function WorkshopFooter({
  onGoHome,
  onEnterCustomer,
  onEnterMechanic,
  onBookService,
}: WorkshopFooterProps) {
  return (
    <footer
      id="contact"
      className="mt-auto border-t border-[#272b34] bg-[#090a0c] px-4 py-10 text-xs text-[#9ca3af] sm:px-6"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 md:grid-cols-12">
        {/* Brand Block */}
        <div className="md:col-span-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f97316] text-[#111418]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight text-white">
                {BRAND_STRINGS.name}
              </p>
              <p className="text-xs text-[#9ca3af]">{BRAND_STRINGS.tagline}</p>
            </div>
          </div>
          <p className="mt-3 max-w-xs leading-relaxed text-[#9ca3af] [text-wrap:pretty]">
            {BRAND_STRINGS.heroSubtitle}
          </p>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3">
          <p className="font-display text-sm font-bold text-white">Quick Links</p>
          <ul className="mt-2 space-y-0.5">
            <li>
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex min-h-[40px] items-center hover:text-[#fb923c]"
              >
                Home &amp; Overview
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onEnterCustomer}
                className="inline-flex min-h-[40px] items-center hover:text-[#fb923c]"
              >
                {BRAND_STRINGS.customerPortalLabel}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onEnterMechanic}
                className="inline-flex min-h-[40px] items-center hover:text-[#fb923c]"
              >
                {BRAND_STRINGS.mechanicPortalLabel}
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Us */}
        <div className="md:col-span-3">
          <p className="font-display text-sm font-bold text-white">Contact Us</p>
          <ul className="mt-3 space-y-2.5">
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#f97316]" />
              <span className="font-mono tabular-nums">{CONTACT_INFO.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#f97316]" />
              <span>{CONTACT_INFO.email}</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#f97316]" />
              <span>{CONTACT_INFO.location}</span>
            </li>
          </ul>
        </div>

        {/* Direct Book / Portals */}
        <div className="flex flex-col items-start gap-2 md:col-span-2 md:items-end">
          <button
            type="button"
            onClick={onBookService ?? onEnterCustomer}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#f97316] px-5 py-2.5 text-xs font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
          >
            <span>{BRAND_STRINGS.primaryCta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEnterCustomer}
              className="inline-flex min-h-[40px] items-center gap-1 px-1 text-xs font-semibold text-[#cbd5e1] hover:text-white"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#f97316]" />
              <span>Customer</span>
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={onEnterMechanic}
              className="inline-flex min-h-[40px] items-center gap-1 px-1 text-xs font-semibold text-[#cbd5e1] hover:text-white"
            >
              <Wrench className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>Mechanic</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-[#272b34] pt-5 text-xs text-[#9ca3af]">
        <span>{CONTACT_INFO.copyright}</span>
        <span>{CONTACT_INFO.loveLine}</span>
      </div>
    </footer>
  );
}
