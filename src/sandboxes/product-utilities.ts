/**
 * Deterministic client-side engines for the 3 Shipped Lab Utilities on /products/<slug>/
 */

export interface OpticalColorResult {
  readonly fgHex: string;
  readonly bgHex: string;
  readonly contrastRatio: number;
  readonly wcagAANormal: boolean;
  readonly wcagAAANormal: boolean;
  readonly wcagAALarge: boolean;
  readonly fgWgslVec3: string;
  readonly bgWgslVec3: string;
  readonly cssTokens: string;
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = Number.parseInt(expanded.slice(0, 2), 16) || 0;
  const g = Number.parseInt(expanded.slice(2, 4), 16) || 0;
  const b = Number.parseInt(expanded.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function srgbChannelToLinear(c8: number): number {
  const s = c8 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map(srgbChannelToLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function calibrateOpticalTokens(fgHex: string, bgHex: string, tokenPrefix = 'sl'): OpticalColorResult {
  const fgRgb = parseHexColor(fgHex);
  const bgRgb = parseHexColor(bgHex);
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const contrastRatio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));

  const fgLin = fgRgb.map((c) => srgbChannelToLinear(c).toFixed(4));
  const bgLin = bgRgb.map((c) => srgbChannelToLinear(c).toFixed(4));

  const fgWgslVec3 = `vec3<f32>(${fgLin[0]}, ${fgLin[1]}, ${fgLin[2]})`;
  const bgWgslVec3 = `vec3<f32>(${bgLin[0]}, ${bgLin[1]}, ${bgLin[2]})`;

  const cssTokens = `:root {\n  --${tokenPrefix}-fg: ${fgHex};\n  --${tokenPrefix}-bg: ${bgHex};\n  /* Verified WCAG 2.2 contrast: ${contrastRatio}:1 */\n}`;

  return {
    fgHex,
    bgHex,
    contrastRatio,
    wcagAANormal: contrastRatio >= 4.5,
    wcagAAANormal: contrastRatio >= 7.0,
    wcagAALarge: contrastRatio >= 3.0,
    fgWgslVec3,
    bgWgslVec3,
    cssTokens,
  };
}

export interface EntityGraphComposerInput {
  readonly orgName: string;
  readonly parentName: string;
  readonly originUrl: string;
  readonly pagePath: string;
  readonly entityKind: 'SoftwareApplication' | 'TechArticle' | 'ResearchOrganization';
  readonly entityTitle: string;
  readonly entityDescription: string;
  readonly maturityLabel: string;
}

export function composeEntityGraphJsonLd(input: EntityGraphComposerInput): string {
  const origin = input.originUrl.replace(/\/+$/, '') || 'https://example.org';
  const path = input.pagePath.startsWith('/') ? input.pagePath : `/${input.pagePath}`;
  const fullUrl = `${origin}${path}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${origin}/#parent-organization`,
      name: input.parentName || 'Parent Organization',
    },
    {
      '@type': 'ResearchOrganization',
      '@id': `${origin}/#lab`,
      name: input.orgName || 'Sequence Labs',
      url: `${origin}/`,
      parentOrganization: { '@id': `${origin}/#parent-organization` },
    },
  ];

  if (input.entityKind === 'SoftwareApplication') {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${fullUrl}#software`,
      name: input.entityTitle,
      description: input.entityDescription,
      operatingSystem: 'Web Browser',
      softwareVersion: input.maturityLabel,
      url: fullUrl,
      creator: { '@id': `${origin}/#lab` },
    });
  } else if (input.entityKind === 'TechArticle') {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${fullUrl}#article`,
      headline: input.entityTitle,
      description: input.entityDescription,
      url: fullUrl,
      author: { '@id': `${origin}/#lab` },
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

export interface EpistemicBriefInput {
  readonly title: string;
  readonly maturity: string;
  readonly verifiedFacts: string;
  readonly openHypothesis: string;
  readonly fallbackPlan: string;
  readonly explicitNonGoals: string;
}

export function compileEpistemicBrief(input: EpistemicBriefInput): { markdown: string; json: string } {
  const lines = (s: string) =>
    s
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  const facts = lines(input.verifiedFacts);
  const nonGoals = lines(input.explicitNonGoals);

  const markdown = [
    `# Epistemic Architecture Brief: ${input.title || 'Untitled Initiative'}`,
    '',
    `- **Declared Maturity Tier**: \`${input.maturity}\``,
    `- **Epistemic Rule**: Claims separated strictly from unverified hypotheses.`,
    '',
    '## 1. Verified Baseline Facts',
    ...(facts.length > 0 ? facts.map((f) => `- ${f}`) : ['- None declared yet.']),
    '',
    '## 2. Falsifiable Open Hypothesis',
    input.openHypothesis.trim() || 'State the single riskiest assumption to validate.',
    '',
    '## 3. Graceful Fallback & Degradation Contract',
    input.fallbackPlan.trim() || 'Define behavior when frontier hardware or external APIs are unavailable.',
    '',
    '## 4. Explicit Non-Goals (Scope Guardrails)',
    ...(nonGoals.length > 0 ? nonGoals.map((g) => `- ${g}`) : ['- None declared yet.']),
    '',
  ].join('\n');

  const json = JSON.stringify(
    {
      schema: 'sequence-labs/epistemic-brief/v1',
      title: input.title,
      maturity: input.maturity,
      verifiedFacts: facts,
      openHypothesis: input.openHypothesis.trim(),
      fallbackPlan: input.fallbackPlan.trim(),
      explicitNonGoals: nonGoals,
    },
    null,
    2,
  );

  return { markdown, json };
}
