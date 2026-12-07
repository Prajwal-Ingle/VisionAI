export interface ServiceCardSpec {
  id: string;
  packageName: string;
  title: string;
  subtitle: string;
  componentId: string;
  iconKey: 'engine' | 'brake' | 'tyres' | 'suspension' | 'diagnostics';
}

export interface WhyChooseUsPillar {
  id: string;
  title: string;
  subtitle: string;
  iconKey: 'pricing' | 'mechanics' | 'updates' | 'customer';
}

export interface TestimonialItem {
  id: string;
  name: string;
  quote: string;
  vehicle: string;
  rating: number;
  initials: string;
}

export const BRAND_STRINGS = {
  name: 'AutoPilot AI',
  tagline: 'Drive Better. Worry Less.',
  workshopBadge: 'Automotive Virtual Garage · Bikes & Cars',
  heroHeadlinePrefix: 'Expert Care for a Smoother',
  heroHeadlineHighlight: 'Drive',
  heroSubtitle:
    'From routine servicing to complex repairs — keep your bike and car in peak condition.',
  primaryCta: 'Book a Service',
  secondaryCta: 'Explore 3D Workshop',
  customerPortalLabel: 'Customer Garage',
  mechanicPortalLabel: 'Mechanic Workshop',
} as const;

export const WORKSHOP_TRUST_STATS = [
  { id: 'customers', value: '5K+', label: 'Sample Fleet Volume', iconKey: 'bike-car' as const },
  { id: 'rating', value: '4.8/5', label: 'Demo Service Rating', iconKey: 'star' as const },
  { id: 'guarantee', value: 'Verified', label: '6-Point QC Sign-Off', iconKey: 'shield' as const },
];

export const COMPREHENSIVE_SERVICES: ServiceCardSpec[] = [
  {
    id: 'engine',
    packageName: 'Periodic Servicing & Oil Change',
    title: 'Engine',
    subtitle: 'Service & Repair',
    componentId: 'engine',
    iconKey: 'engine',
  },
  {
    id: 'brake',
    packageName: 'Brake & Safety Inspection',
    title: 'Brake',
    subtitle: 'Inspection & Fix',
    componentId: 'front-brake',
    iconKey: 'brake',
  },
  {
    id: 'tyres',
    packageName: 'Tyres & Wheel Alignment',
    title: 'Tyres',
    subtitle: 'Sales & Fitting',
    componentId: 'front-wheel',
    iconKey: 'tyres',
  },
  {
    id: 'suspension',
    packageName: 'Suspension Check & Repair',
    title: 'Suspension',
    subtitle: 'Check & Repair',
    componentId: 'rear-suspension',
    iconKey: 'suspension',
  },
  {
    id: 'diagnostics',
    packageName: 'Advanced Diagnostics',
    title: 'Advanced',
    subtitle: 'Diagnostics',
    componentId: 'battery',
    iconKey: 'diagnostics',
  },
];

export const INTERACTIVE_3D_COPY = {
  headingLead: 'Explore Your Vehicle in',
  headingAccent: '3D',
  description:
    'Click any hotspot on the chassis to review service wear and open its diagnostic view.',
  ctaLabel: 'Try 3D Workshop',
  hotspots: [
    { id: 'engine', label: 'Engine', componentId: 'engine', left: '29%', top: '24%' },
    { id: 'rear-suspension', label: 'Suspension', componentId: 'rear-suspension', left: '80%', top: '23%' },
    { id: 'front-brake', label: 'Brakes', componentId: 'front-brake', left: '36%', top: '78%' },
    { id: 'front-wheel', label: 'Tyres', componentId: 'front-wheel', left: '82%', top: '76%' },
  ],
} as const;

export const WHY_CHOOSE_US_PILLARS: WhyChooseUsPillar[] = [
  {
    id: 'pricing',
    title: 'Transparent Pricing',
    subtitle: 'Upfront estimates only',
    iconKey: 'pricing',
  },
  {
    id: 'mechanics',
    title: 'Skilled Mechanics',
    subtitle: 'Certified workshop bay',
    iconKey: 'mechanics',
  },
  {
    id: 'updates',
    title: 'Real-Time Updates',
    subtitle: 'Live progress sync',
    iconKey: 'updates',
  },
  {
    id: 'customer',
    title: 'Customer First',
    subtitle: 'Sign-off before closure',
    iconKey: 'customer',
  },
];

export const FEATURED_SPOTLIGHT_QUOTES: TestimonialItem[] = [
  {
    id: 'rohan',
    name: 'Rohan Mehta',
    quote:
      'AutoPilot AI showed the exact brake pad measurement and estimate before work began. Delivery was right on schedule.',
    vehicle: 'Hyundai i20 N Line',
    rating: 5,
    initials: 'RM',
  },
  {
    id: 'vikram',
    name: 'Vikram Joshi',
    quote:
      'Switching between my bike and car service schedules in one garage view saved two separate workshop calls.',
    vehicle: 'Pulsar NS200 & i20',
    rating: 5,
    initials: 'VJ',
  },
];

export const WORKSHOP_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'sneha',
    name: 'Sneha Patil',
    quote:
      'Clear wear percentages and smooth booking. Both my scooter and hatchback run better after servicing.',
    vehicle: 'Pulsar NS200 Owner',
    rating: 5,
    initials: 'SP',
  },
  {
    id: 'amit',
    name: 'Amit Desai',
    quote:
      'Inspecting the exploded front brake assembly right next to the quote made every part charge easy to trust.',
    vehicle: 'Workshop Customer',
    rating: 5,
    initials: 'AD',
  },
  {
    id: 'kunal',
    name: 'Kunal Sharma',
    quote: 'Fast bay turnaround, fair estimate approvals, and instant status updates on pickup.',
    vehicle: 'Daily Rider',
    rating: 5,
    initials: 'KS',
  },
];

export const CONTACT_INFO = {
  phone: '+91 98765 43210',
  email: 'hello@autopilot-garage.in',
  location: 'Nagpur, Maharashtra',
  copyright: '© 2026 AutoPilot AI · Virtual Garage & 3D Workshop (Demo).',
  loveLine: 'Built with precision for bike & car owners',
} as const;
