import type { ExperimentSpec } from './types.js';

export const HERO_INSTRUMENT_SPEC = {
  instrumentId: 'hero-observatory' as const,
  code: 'INS-00',
  title: 'Harmonic Observatory Field',
  defaultSeed: 4072,
  parameters: [
    {
      key: 'frequency',
      label: 'Harmonic Order',
      unit: 'k',
      min: 2,
      max: 9,
      step: 0.1,
      defaultValue: 4.5,
      description: 'Primary spatial wave number governing optical nodal intersections.',
    },
    {
      key: 'aperture',
      label: 'Aperture Ratio',
      unit: 'f/',
      min: 0.25,
      max: 1.0,
      step: 0.05,
      defaultValue: 0.65,
      description: 'Controls optical beam collimation and edge falloff.',
    },
    {
      key: 'coherence',
      label: 'Phase Coherence',
      unit: 'φ',
      min: 0.1,
      max: 1.0,
      step: 0.05,
      defaultValue: 0.72,
      description: 'Coupling strength between primary and conjugate standing waves.',
    },
  ],
} as const;

export const EXPERIMENTS: readonly ExperimentSpec[] = [
  {
    slug: 'aperture-caustics',
    instrumentId: 'aperture-caustics',
    code: 'EXP-01',
    title: 'Aperture Caustics & Volumetric Light Field',
    subtitle: 'Analytical diffraction and chromatic dispersion through a variable-blade optical diaphragm.',
    maturity: 'Working Prototype',
    domain: 'Optical Computation & WebGPU Shaders',
    summary:
      'Models coherent light passing through an N-blade mechanical iris and refracting across a synthetic curved condenser lens. Every parameter—blade count, focal depth, refractive dispersion, and beam angle—recomputes the analytical caustic envelope in real time.',
    hypothesis:
      'Optical instruments convey depth and materiality far better than decorative particle clouds when governed by real geometric optics—polygonal aperture SDFs, caustic intensity envelopes, and subtle spectral dispersion.',
    mathematicalLaw:
      'Polygonal diaphragm distance field combined with multi-harmonic caustic phase integration and Cauchy-inspired RGB refractive offset around an interactive optical axis.',
    equationDisplay: 'I(p) = Σ_k exp(-|d_N(p - c_k)| / σ) · cos²(ω · ‖p - f‖ + δ_λ)',
    performanceNotes:
      'Single-pass full-screen WGSL fragment shader with 16-byte-aligned uniform buffer on WebGPU; bespoke analytical Canvas2D caustic and iris renderer on non-WebGPU browsers. Automatically pauses outside viewport and steps DPR down if frame time exceeds 28 ms.',
    commercialApplications: [
      'Interactive optical product configurators for hardware, cameras, and precision industrial equipment',
      'Museum-grade spatial brand headers that remain legible at t = 0 under reduced-motion constraints',
      'Deterministic visual telemetry surfaces for photonic, lidar, and sensor diagnostics',
    ],
    defaultSeed: 1842,
    parameters: [
      {
        key: 'blades',
        label: 'Iris Blades',
        unit: 'N',
        min: 3,
        max: 12,
        step: 1,
        defaultValue: 7,
        description: 'Number of mechanical diaphragm blades shaping the diffraction spikes.',
      },
      {
        key: 'focal',
        label: 'Focal Depth',
        unit: 'mm',
        min: 0.2,
        max: 1.8,
        step: 0.05,
        defaultValue: 0.95,
        description: 'Optical condenser focus distance shifting caustic concentration.',
      },
      {
        key: 'dispersion',
        label: 'Chromatic Dispersion',
        unit: 'Δn',
        min: 0.0,
        max: 1.0,
        step: 0.05,
        defaultValue: 0.45,
        description: 'Subtle refractive index separation between warm tungsten and mineral teal wavelengths.',
      },
      {
        key: 'exposure',
        label: 'Aperture Gain',
        unit: 'EV',
        min: 0.4,
        max: 1.6,
        step: 0.05,
        defaultValue: 1.0,
        description: 'Controls luminous dynamic range while preserving highlight roll-off.',
      },
    ],
    presets: [
      {
        id: 'collimated-7',
        label: '7-Blade Collimated',
        values: { blades: 7, focal: 0.95, dispersion: 0.45, exposure: 1.0 },
      },
      {
        id: 'triangular-prism',
        label: '3-Blade Prism',
        values: { blades: 3, focal: 1.35, dispersion: 0.85, exposure: 1.15 },
      },
      {
        id: 'monochrome-condenser',
        label: 'Achromatic Condenser',
        values: { blades: 10, focal: 0.6, dispersion: 0.05, exposure: 0.9 },
      },
    ],
  },
  {
    slug: 'chladni-resonance',
    instrumentId: 'chladni-resonance',
    code: 'EXP-02',
    title: 'Chladni Eigenmode & Phase Resonance Instrument',
    subtitle: 'Interactive two-dimensional acoustic plate standing waves and nodal line synthesis.',
    maturity: 'Working Prototype',
    domain: 'Physical Computation & Wave Topology',
    summary:
      'Visualizes the zero-amplitude nodal contours of a vibrating square elastic plate driven at mixed harmonic eigenmodes (n, m). Moving the excitation probe across the plate perturbs phase coupling in real time while preserving crisp standing-wave symmetry.',
    hypothesis:
      'Classical partial differential equations yield infinitely richer, more explainable generative visual grammars than random noise—making physical laws inspectable directly in the browser.',
    mathematicalLaw:
      'Superposition of orthogonal Neumann eigenmodes on a square acoustic plate with continuous mode-ratio interpolation, phase offset, and boundary damping.',
    equationDisplay: 'u(x,y) = α·cos(nπx)cos(mπy) - β·cos(mπx)cos(nπy)',
    performanceNotes:
      'Evaluated per-pixel in WGSL on WebGPU with analytic gradient-based nodal line antialiasing (fwidth-equivalent step scaling); Canvas2D parity computes a calibrated marching-contour / nodal density field with adaptive grid resolution.',
    commercialApplications: [
      'Interactive educational and museum installations translating acoustics into visual geometry',
      'Audio-reactive spatial design systems with deterministic, reproducible seed states',
      'Brand identity engines rooted in physical science rather than arbitrary vector packs',
    ],
    defaultSeed: 2911,
    parameters: [
      {
        key: 'modeN',
        label: 'Eigenmode n',
        unit: 'Hz·x',
        min: 1,
        max: 9,
        step: 0.25,
        defaultValue: 3.0,
        description: 'Primary horizontal harmonic wave number.',
      },
      {
        key: 'modeM',
        label: 'Eigenmode m',
        unit: 'Hz·y',
        min: 1,
        max: 9,
        step: 0.25,
        defaultValue: 5.0,
        description: 'Orthogonal vertical harmonic wave number.',
      },
      {
        key: 'coupling',
        label: 'Mode Coupling',
        unit: 'α/β',
        min: -1.0,
        max: 1.0,
        step: 0.05,
        defaultValue: 0.85,
        description: 'Relative sign and weight between conjugate plate eigenmodes.',
      },
      {
        key: 'sharpness',
        label: 'Nodal Sharpness',
        unit: 'Q',
        min: 0.2,
        max: 1.0,
        step: 0.01,
        defaultValue: 0.72,
        description: 'Resonance quality factor narrowing the fine nodal grain lines.',
      },
    ],
    presets: [
      {
        id: 'classic-3-5',
        label: 'Classic (3, 5)',
        values: { modeN: 3.0, modeM: 5.0, coupling: 0.85, sharpness: 0.72 },
      },
      {
        id: 'octagonal-4-7',
        label: 'High-Order (4, 7)',
        values: { modeN: 4.0, modeM: 7.0, coupling: -0.9, sharpness: 0.88 },
      },
      {
        id: 'symmetric-2-6',
        label: 'Symmetric Lattice (2, 6)',
        values: { modeN: 2.0, modeM: 6.0, coupling: 1.0, sharpness: 0.65 },
      },
    ],
  },
  {
    slug: 'morphogenetic-advection',
    instrumentId: 'morphogenetic-advection',
    code: 'EXP-03',
    title: 'Morphogenetic Curl-Flow & Reaction Emergence',
    subtitle: 'Divergence-free curl-potential streamlines coupled with anisotropic reaction-diffusion ridges.',
    maturity: 'Working Prototype',
    domain: 'Emergent Systems & Field Simulation',
    summary:
      'Constructs a continuous potential field whose curl drives incompressible fluid-like streamlines while a nonlinear reaction threshold crystallizes mineral contour bands. Pointer coordinates inject a localized vortex dipole that bends surrounding streamlines without breaking deterministic reproducibility.',
    hypothesis:
      'Coupling analytical curl fields with controlled phase advection delivers organic biological/geological emergence at a fraction of the memory bandwidth of naive multi-pass fluid solvers.',
    mathematicalLaw:
      'Two-dimensional curl operator v(x,y) = (∂ψ/∂y, -∂ψ/∂x) over multi-octave harmonic stream functions ψ, perturbed by an interactive dipole kernel.',
    equationDisplay: 'v = ∇ × ψ(p, t) + Γ · (r⊥ / (‖r‖² + ε))',
    performanceNotes:
      'Stateless analytical advection steps in WGSL avoid floating-point ping-pong texture compatibility failures across mobile WebGPU drivers; Canvas2D parity integrates deterministic seeded RK2 streamlines over the exact same stream function.',
    commercialApplications: [
      'Geospatial, oceanographic, and supply-chain flow visualization without heavy WebGL boilerplate',
      'Interactive editorial data storytelling where flow density maps directly to live metrics',
      'Low-power ambient architectural displays with deterministic thermal ceilings',
    ],
    defaultSeed: 5304,
    parameters: [
      {
        key: 'scale',
        label: 'Field Scale',
        unit: 'λ',
        min: 1.2,
        max: 6.0,
        step: 0.1,
        defaultValue: 2.8,
        description: 'Spatial frequency of the underlying stream-function eddies.',
      },
      {
        key: 'vorticity',
        label: 'Dipole Vorticity',
        unit: 'Γ',
        min: 0.0,
        max: 1.5,
        step: 0.05,
        defaultValue: 0.75,
        description: 'Rotational strength of the interactive pointer perturbation.',
      },
      {
        key: 'viscosity',
        label: 'Damping / Viscosity',
        unit: 'ν',
        min: 0.1,
        max: 1.0,
        step: 0.05,
        defaultValue: 0.45,
        description: 'Smooths fine-scale harmonics into laminar flow contours.',
      },
      {
        key: 'contrast',
        label: 'Ridge Crystallization',
        unit: 'κ',
        min: 0.2,
        max: 1.0,
        step: 0.01,
        defaultValue: 0.68,
        description: 'Reaction threshold steepness sharpening filament boundaries.',
      },
    ],
    presets: [
      {
        id: 'laminar-mineral',
        label: 'Laminar Mineral',
        values: { scale: 2.8, vorticity: 0.75, viscosity: 0.45, contrast: 0.68 },
      },
      {
        id: 'turbulent-eddy',
        label: 'Fine Eddies',
        values: { scale: 5.1, vorticity: 1.25, viscosity: 0.2, contrast: 0.85 },
      },
      {
        id: 'geological-strata',
        label: 'Geological Strata',
        values: { scale: 1.7, vorticity: 0.35, viscosity: 0.85, contrast: 0.55 },
      },
    ],
  },
  {
    slug: 'parametric-grid-synthesis',
    instrumentId: 'parametric-grid-synthesis',
    code: 'EXP-04',
    title: 'Parametric Coordinate & Generative Typography Engine',
    subtitle: 'Deterministic Swiss modular grid subdivision and optical glyph-density synthesis.',
    maturity: 'Working Prototype',
    domain: 'Generative UI & Parametric Layout Systems',
    summary:
      'Explores deterministic generative UI prior to stochastic LLM layout generation. Given a modular ratio law, subdivision depth, optical tension, and seed, the engine computes non-overlapping editorial grid cells, vernier coordinate rulers, and proportional glyph-block weights.',
    hypothesis:
      'Before delegating UI composition to stochastic language models, organizations need deterministic parametric layout engines that mathematically guarantee alignment, contrast, and hierarchy.',
    mathematicalLaw:
      'Recursive golden/harmonic binary space partitioning with seeded weight quantization and optical margin conservation.',
    equationDisplay: 'R(k+1) = split(R(k), ρ ∈ {1/φ, 2/3, 3/5}, H(seed, k))',
    performanceNotes:
      'WGSL fragment shader renders the crisp coordinate vernier, harmonic optical density field, and anti-aliased grid subdivisions; Canvas2D parity executes the identical deterministic binary partition tree and plots crisp vector rulers and typographic proportion indices.',
    commercialApplications: [
      'Deterministic generative UI guardrails for enterprise design systems and automated publishing',
      'Algorithmic poster, editorial, and technical datasheet generation with zero layout collisions',
      'Parametric component previewers that validate design tokens across extreme aspect ratios',
    ],
    defaultSeed: 7190,
    parameters: [
      {
        key: 'subdivisions',
        label: 'Modular Depth',
        unit: 'lvl',
        min: 2,
        max: 7,
        step: 1,
        defaultValue: 5,
        description: 'Number of harmonic coordinate subdivisions along primary axes.',
      },
      {
        key: 'ratio',
        label: 'Proportion Ratio',
        unit: 'ρ',
        min: 0.3,
        max: 0.75,
        step: 0.01,
        defaultValue: 0.62,
        description: 'Split ratio governing asymmetry (0.62 ≈ Golden Section φ⁻¹).',
      },
      {
        key: 'tension',
        label: 'Optical Tension',
        unit: 'τ',
        min: 0.1,
        max: 1.0,
        step: 0.01,
        defaultValue: 0.58,
        description: 'Modulates cell density weighting toward the interactive focal reticle.',
      },
      {
        key: 'weight',
        label: 'Ink Density',
        unit: 'w',
        min: 0.2,
        max: 1.0,
        step: 0.01,
        defaultValue: 0.64,
        description: 'Controls hairline rule prominence and typographic block mass.',
      },
    ],
    presets: [
      {
        id: 'golden-folio',
        label: 'Golden Folio (0.62)',
        values: { subdivisions: 5, ratio: 0.62, tension: 0.58, weight: 0.64 },
      },
      {
        id: 'swiss-third',
        label: 'Swiss Thirds (0.33)',
        values: { subdivisions: 6, ratio: 0.33, tension: 0.4, weight: 0.78 },
      },
      {
        id: 'archival-index',
        label: 'Archival Index',
        values: { subdivisions: 4, ratio: 0.5, tension: 0.85, weight: 0.45 },
      },
    ],
  },
];

export function getExperimentBySlug(slug: string): ExperimentSpec | undefined {
  return EXPERIMENTS.find((e) => e.slug === slug);
}
