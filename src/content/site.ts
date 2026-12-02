export const SITE_IDENTITY = {
  labName: 'Sequence Labs',
  labTagline: 'Applied R&D Laboratory & Interactive Innovation Studio',
  labThesis:
    'The living workshop of Native Sequence—where the Adjacent Possible becomes runnable software, verifiable diagnostics, and incubated products.',
  parentCompany: {
    name: 'Native Sequence',
    location: 'Atlanta, Georgia',
    founder: 'Christian Gregory',
    philosophy: 'The Architecture of Possibility',
    framework: 'Adjacent Possible',
    sequence: 'Knowledge → Connection → Creation',
    practices: [
      'Strategy',
      'Brand',
      'Digital Engineering',
      'Marketing & Growth',
      'AI & Intelligent Systems',
      'Universal Discovery Architecture',
      'Emerging Technology',
    ] as readonly string[],
    referenceDomainLabel: 'nativesequence.com (Flagship Agency — Protected Reference)',
  },
  navItems: [
    { label: 'Experiments', href: '/experiments/', code: '01' },
    { label: 'Sandboxes', href: '/sandboxes/', code: '02' },
    { label: 'Products', href: '/products/', code: '03' },
    { label: 'Notes & Benchmarks', href: '/notes/', code: '04' },
    { label: 'Studio', href: '/studio/', code: '05' },
  ] as readonly { readonly label: string; readonly href: string; readonly code: string }[],
  secondaryNavItems: [
    { label: 'Benchmarks', href: '/benchmarks/' },
    { label: 'Directions', href: '/directions/' },
    { label: 'Collaborate', href: '/collaborate/' },
  ] as readonly { readonly label: string; readonly href: string }[],
} as const;

export const MATURITY_DEFINITIONS = [
  {
    status: 'Research Exploration',
    code: 'M1',
    description:
      'Early hypothesis, optical/mathematical study, or architectural exploration prior to production hardening.',
  },
  {
    status: 'Working Prototype',
    code: 'M2',
    description:
      'Interactive, verifiable software executing live in this workspace with inspectable state and documented boundaries.',
  },
  {
    status: 'Active Build',
    code: 'M3',
    description:
      'In-progress product architecture or system under active engineering toward standalone release.',
  },
  {
    status: 'Production Standard',
    code: 'M4',
    description:
      'Established engineering pattern, web standard, or verified implementation ready for durable deployment.',
  },
] as const;
