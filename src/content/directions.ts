import type { CreativeDirectionSpec } from './types.js';

export const CREATIVE_DIRECTIONS: readonly CreativeDirectionSpec[] = [
  {
    slug: 'optical-vernier',
    code: 'DIR-04',
    name: 'Optical Vernier (Selected Synthesis)',
    instrumentId: 'dir-optical-vernier',
    status: 'Selected Production Synthesis',
    thesis:
      'Synthesizes the calibrated dark-chamber precision of an optical observatory with the quiet daylight legibility of an archival technical monograph. Live computational instruments sit inside deep graphite-slate chambers with hairline coordinate ticks, while technical essays, sandboxes, and specifications breathe on warm museum-paper surfaces.',
    palette: [
      { name: 'Observatory Graphite', hex: '#101418', role: 'Instrument chambers & dark contrast ground' },
      { name: 'Machined Slate', hex: '#192026', role: 'Interactive workbench controls & telemetry strips' },
      { name: 'Archival Vellum', hex: '#F5F2EB', role: 'Primary reading ground & monograph chambers' },
      { name: 'Mineral Paper', hex: '#EAE5DA', role: 'Secondary cards, technical tables & inset surfaces' },
      { name: 'Iron Ink', hex: '#15191D', role: 'Primary typography on light surfaces (15.4:1 contrast)' },
      { name: 'Tungsten Ochre', hex: '#9A5B1A', role: 'Light-surface calibrated accent (5.1:1 on vellum)' },
      { name: 'Instrument Brass', hex: '#D89A4B', role: 'Dark-chamber active readout accent (7.6:1 on slate)' },
      { name: 'Mineral Verdigris', hex: '#1F6B68', role: 'Verification & state confirmation accent (5.9:1 on vellum)' },
    ],
    typographyRegister:
      'Editorial display serif (optical charter/serif stack) paired with neutral neo-grotesque UI sans and strict tabular-numeral monospace for parameters, equations, seeds, and benchmark telemetry.',
    motionPhilosophy:
      'Authored Stillness at t = 0: every shader and Canvas2D surface composes a finished diagram before a single animation frame advances. Motion runs only within viewport visibility and yields immediately to prefers-reduced-motion or the global Motion: Still switch.',
    strengths: [
      'Unmistakably related to Native Sequence architectural restraint while sharper and more laboratory-forward.',
      'Solves the classic dark-lab readability flaw by reserving dark surfaces strictly for optical instruments and placing long-form R&D reading on high-contrast warm paper.',
      'Delivers WCAG 2.2 AA/AAA contrast across both dark observatory chambers and daylight monograph bands.',
      'Zero generic AI clichés—no neon purple, no glassmorphism, no faux hacker terminals.',
    ],
    tradeoffs: [
      'Requires disciplined token boundaries whenever light and dark chambers transition.',
      'Subtle tonal palette demands crisp spatial hierarchy and hairline borders rather than loud color fills.',
    ],
    scores: {
      originality: 9.2,
      legibility: 9.6,
      interactiveUtility: 9.4,
      mobileErgonomics: 9.3,
      parentKinship: 9.5,
    },
  },
  {
    slug: 'calibrated-slate',
    code: 'DIR-01',
    name: 'Instrument Precision / Calibrated Slate',
    instrumentId: 'dir-calibrated-slate',
    status: 'Preserved Exploration',
    thesis:
      'A full-spectrum dark optical bench modeled on astronomical spectrographs and precision calipers. Fine coordinate hairlines, tungsten calibration marks, and deep slate surfaces surround illuminated mathematical fields.',
    palette: [
      { name: 'Deep Slate', hex: '#0D1014', role: 'Primary ground across all bands' },
      { name: 'Calibrated Surface', hex: '#161B22', role: 'Panels, readouts, and controls' },
      { name: 'Bone White', hex: '#F1EFE9', role: 'Primary text and crisp diagram strokes' },
      { name: 'Tungsten Amber', hex: '#D89643', role: 'Primary active index & reticle indicator' },
      { name: 'Mineral Teal', hex: '#48A19D', role: 'Secondary telemetry & field state' },
    ],
    typographyRegister:
      'Tightly tracked geometric sans headlines paired with high-density tabular monospace coordinates and technical indices.',
    motionPhilosophy:
      'Slow vernier micro-oscillation and damped reticle tracking that responds directly to pointer position.',
    strengths: [
      'Maximum perceived contrast for luminous WebGPU caustic and interference shaders.',
      'Immediate laboratory instrument personality with high visual discipline.',
    ],
    tradeoffs: [
      'Sustained dark-on-light reading across 1,000-word R&D notebooks causes greater eye fatigue in bright daylight environments.',
      'Risk of converging slightly toward developer-tool dark themes if not carefully balanced with editorial typography.',
    ],
    scores: {
      originality: 8.6,
      legibility: 8.3,
      interactiveUtility: 9.2,
      mobileErgonomics: 8.5,
      parentKinship: 8.7,
    },
  },
  {
    slug: 'monograph-atelier',
    code: 'DIR-02',
    name: 'Tactile Paper & Monograph Atelier',
    instrumentId: 'dir-monograph-atelier',
    status: 'Preserved Exploration',
    thesis:
      'An all-daylight technical publication modeled on mid-century Swiss engineering monographs and architectural folios. Warm vellum grounds, iron-gall ink rules, and burnt sienna marginalia treat interactive software as printable plates.',
    palette: [
      { name: 'Warm Vellum', hex: '#F7F4EC', role: 'Primary paper ground' },
      { name: 'Drafting Linen', hex: '#ECE6D9', role: 'Inset diagram & table ground' },
      { name: 'Iron-Gall Ink', hex: '#17191C', role: 'Primary ink & hairline rules' },
      { name: 'Burnt Sienna', hex: '#A54328', role: 'Editorial annotation & active marker' },
      { name: 'Graphite Dust', hex: '#555B61', role: 'Secondary metadata & captions' },
    ],
    typographyRegister:
      'High-contrast editorial serif display paired with classic grotesque body copy and small-caps marginalia.',
    motionPhilosophy:
      'Drafting-table stillness—interactive fields update like plotted ink contours with minimal decorative drift.',
    strengths: [
      'Extraordinary readability for long-form applied R&D essays and diagnostic briefs.',
      'Completely detached from generic dark-mode AI tropes; feels timeless and authoritative.',
    ],
    tradeoffs: [
      'Additive light shaders (caustics, volumetric beams) lose optical depth on bright paper backgrounds unless framed in a darker viewport.',
      'Can read slightly more like a publishing house than a live computational hardware/software workbench.',
    ],
    scores: {
      originality: 8.9,
      legibility: 9.7,
      interactiveUtility: 8.4,
      mobileErgonomics: 9.2,
      parentKinship: 9.1,
    },
  },
  {
    slug: 'harmonic-field',
    code: 'DIR-03',
    name: 'Physical Computation / Harmonic Field',
    instrumentId: 'dir-harmonic-field',
    status: 'Preserved Exploration',
    thesis:
      'Grounded in acoustic plates, wave topology, and mineral materiality. Alabaster and oxidized sage surfaces surround standing-wave geometric diagrams rendered with copper and graphite nodal lines.',
    palette: [
      { name: 'Mineral Alabaster', hex: '#EEF1EE', role: 'Primary cool-stone ground' },
      { name: 'Obsidian Graphite', hex: '#121719', role: 'Primary nodal contrast & dark blocks' },
      { name: 'Oxidized Sage', hex: '#395B53', role: 'Structural secondary accent' },
      { name: 'Copper Resonance', hex: '#A65832', role: 'Active harmonic excitation & markers' },
      { name: 'Stone Mist', hex: '#DCE2DD', role: 'Subtle stepped band separation' },
    ],
    typographyRegister:
      'Architectural neo-grotesque display with wide metric rhythm and crisp monospace nodal indices.',
    motionPhilosophy:
      'Standing-wave phase coherence—visual structures respond continuously to frequency ratios and damping coefficients.',
    strengths: [
      'Distinctive material palette that bridges physical science and digital computation.',
      'Strong conceptual tie to Sequence Labs Chladni and wave-field experiments.',
    ],
    tradeoffs: [
      'Cool green-stone tint feels slightly narrower across diverse enterprise/AI sandbox contexts than neutral archival vellum + calibrated slate.',
      'Copper-on-sage requires tighter contrast monitoring for small control labels.',
    ],
    scores: {
      originality: 9.0,
      legibility: 8.7,
      interactiveUtility: 8.8,
      mobileErgonomics: 8.8,
      parentKinship: 8.6,
    },
  },
];

export function getDirectionBySlug(slug: string): CreativeDirectionSpec | undefined {
  return CREATIVE_DIRECTIONS.find((d) => d.slug === slug);
}
