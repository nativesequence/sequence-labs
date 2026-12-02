export type MaturityStatus =
  | 'Research Exploration'
  | 'Working Prototype'
  | 'Active Build'
  | 'Production Standard';

export type InstrumentId =
  | 'hero-observatory'
  | 'aperture-caustics'
  | 'chladni-resonance'
  | 'morphogenetic-advection'
  | 'parametric-grid-synthesis'
  | 'dir-calibrated-slate'
  | 'dir-monograph-atelier'
  | 'dir-harmonic-field'
  | 'dir-optical-vernier';

export interface ParameterSpec {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly defaultValue: number;
  readonly description: string;
}

export interface ExperimentPreset {
  readonly id: string;
  readonly label: string;
  readonly values: Record<string, number>;
}

export interface ExperimentSpec {
  readonly slug: string;
  readonly instrumentId: InstrumentId;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly maturity: MaturityStatus;
  readonly domain: string;
  readonly summary: string;
  readonly hypothesis: string;
  readonly mathematicalLaw: string;
  readonly equationDisplay: string;
  readonly performanceNotes: string;
  readonly commercialApplications: readonly string[];
  readonly parameters: readonly ParameterSpec[];
  readonly presets: readonly ExperimentPreset[];
  readonly defaultSeed: number;
}

export interface SandboxSpec {
  readonly slug: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly maturity: MaturityStatus;
  readonly executionLabel: string;
  readonly summary: string;
  readonly epistemicBoundary: string;
  readonly optionalExtensionBoundary: string;
  readonly capabilities: readonly string[];
}

export interface ProductSpec {
  readonly slug: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly maturity: MaturityStatus;
  readonly category: 'Shipped Lab Utility' | 'Incubator Architecture Slot';
  readonly executionLabel: string;
  readonly summary: string;
  readonly problemSolved: string;
  readonly architectureNotes: string;
  readonly runnable: boolean;
  readonly targetDistribution: string;
}

export interface ResearchNoteSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly codeBlock?: {
    readonly language: string;
    readonly caption: string;
    readonly code: string;
  };
  readonly callout?: {
    readonly label: string;
    readonly text: string;
  };
}

export interface ResearchNoteSpec {
  readonly slug: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly maturity: MaturityStatus;
  readonly publishedLabel: string;
  readonly readTime: string;
  readonly category: string;
  readonly abstract: string;
  readonly epistemicNote: string;
  readonly sections: readonly ResearchNoteSection[];
  readonly relatedRoutes: readonly { readonly label: string; readonly href: string }[];
}

export interface SprintShapeSpec {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly duration: string;
  readonly maturity: MaturityStatus;
  readonly audience: string;
  readonly objective: string;
  readonly deliverables: readonly string[];
  readonly exitCriteria: string;
  readonly nativeSequenceBridge: string;
}

export interface CreativeDirectionSpec {
  readonly slug: string;
  readonly code: string;
  readonly name: string;
  readonly instrumentId: InstrumentId;
  readonly status: 'Selected Production Synthesis' | 'Preserved Exploration';
  readonly thesis: string;
  readonly palette: readonly { readonly name: string; readonly hex: string; readonly role: string }[];
  readonly typographyRegister: string;
  readonly motionPhilosophy: string;
  readonly strengths: readonly string[];
  readonly tradeoffs: readonly string[];
  readonly scores: {
    readonly originality: number;
    readonly legibility: number;
    readonly interactiveUtility: number;
    readonly mobileErgonomics: number;
    readonly parentKinship: number;
  };
}

export interface PageMeta {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly pageType:
    | 'home'
    | 'experiments'
    | 'experiment-detail'
    | 'sandboxes'
    | 'sandbox-detail'
    | 'products'
    | 'product-detail'
    | 'notes'
    | 'note-detail'
    | 'benchmarks'
    | 'studio'
    | 'collaborate'
    | 'directions'
    | 'direction-detail'
    | 'review'
    | 'not-found';
  readonly schemaKind:
    | 'WebPage'
    | 'CollectionPage'
    | 'SoftwareApplication'
    | 'TechArticle'
    | 'ContactPage';
  readonly breadcrumbs: readonly { readonly name: string; readonly path: string }[];
  readonly extraEntity?: {
    readonly name: string;
    readonly description: string;
    readonly applicationCategory?: string;
    readonly maturity?: MaturityStatus;
    readonly articleSection?: string;
  };
}
