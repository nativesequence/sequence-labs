export interface DiscoveryAuditItem {
  readonly label: string;
  readonly tier: 'Established Web Standard' | 'Emerging Agent Convention';
  readonly status: 'pass' | 'warn' | 'info';
  readonly detail: string;
}

export interface DiscoveryAuditReport {
  readonly sourceLabel: string;
  readonly title: string;
  readonly metaDescription: string;
  readonly robotsMeta: string;
  readonly h1Count: number;
  readonly headingOutline: readonly { readonly level: number; readonly text: string }[];
  readonly landmarks: readonly string[];
  readonly hasSkipLink: boolean;
  readonly jsonLdBlocks: number;
  readonly jsonLdTypes: readonly string[];
  readonly jsonLdErrors: readonly string[];
  readonly items: readonly DiscoveryAuditItem[];
}

export function analyzeHtmlSnippet(html: string, sourceLabel = 'Pasted HTML / JSON-LD Snippet'): DiscoveryAuditReport {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const descMatch =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ??
    html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const metaDescription = descMatch ? descMatch[1].trim() : '';

  const robotsMatch =
    html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["'][^>]*>/i) ??
    html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']robots["'][^>]*>/i);
  const robotsMeta = robotsMatch ? robotsMatch[1].trim() : 'Not declared';

  const headingOutline: { level: number; text: string }[] = [];
  const headingRegex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let hMatch: RegExpExecArray | null;
  while ((hMatch = headingRegex.exec(html)) !== null) {
    const cleanText = hMatch[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    headingOutline.push({ level: Number(hMatch[1]), text: cleanText });
  }
  const h1Count = headingOutline.filter((h) => h.level === 1).length;

  const landmarks: string[] = [];
  for (const tag of ['header', 'nav', 'main', 'footer', 'article', 'aside']) {
    if (new RegExp(`<${tag}[\\s>]`, 'i').test(html)) {
      landmarks.push(`<${tag}>`);
    }
  }
  const hasSkipLink = /href=["']#main-content["']/i.test(html);

  const jsonLdTypes = new Set<string>();
  const jsonLdErrors: string[] = [];
  let jsonLdBlocks = 0;

  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let sMatch: RegExpExecArray | null;
  while ((sMatch = scriptRegex.exec(html)) !== null) {
    jsonLdBlocks++;
    parseJsonLdPayload(sMatch[1], jsonLdTypes, jsonLdErrors);
  }

  // Also allow pasting bare JSON-LD without <script> wrapper
  if (jsonLdBlocks === 0 && html.trim().startsWith('{')) {
    jsonLdBlocks = 1;
    parseJsonLdPayload(html.trim(), jsonLdTypes, jsonLdErrors);
  }

  const items: DiscoveryAuditItem[] = [
    {
      label: 'Document <title> & Meta Description',
      tier: 'Established Web Standard',
      status: title && metaDescription ? 'pass' : 'warn',
      detail: title
        ? `Title (${title.length} chars) and description (${metaDescription.length} chars) detected.`
        : 'Missing <title> or meta description in provided snippet.',
    },
    {
      label: 'Single <h1> Heading Discipline',
      tier: 'Established Web Standard',
      status: h1Count === 1 ? 'pass' : 'warn',
      detail: `Found ${h1Count} <h1> element(s) and ${headingOutline.length} total heading(s).`,
    },
    {
      label: 'Semantic Landmarks & Skip Navigation',
      tier: 'Established Web Standard',
      status: landmarks.includes('<main>') && hasSkipLink ? 'pass' : 'warn',
      detail: `Landmarks: ${landmarks.join(', ') || 'none'}. Skip link (#main-content): ${hasSkipLink ? 'present' : 'absent'}.`,
    },
    {
      label: 'Schema.org JSON-LD @graph Integrity',
      tier: 'Established Web Standard',
      status: jsonLdBlocks > 0 && jsonLdErrors.length === 0 ? 'pass' : 'warn',
      detail:
        jsonLdErrors.length > 0
          ? `Parse/schema issues: ${jsonLdErrors.join('; ')}`
          : jsonLdBlocks > 0
            ? `${jsonLdBlocks} valid JSON-LD block(s) declaring: ${Array.from(jsonLdTypes).join(', ')}.`
            : 'No JSON-LD structured data found.',
    },
    {
      label: 'Robots / Indexing Directive',
      tier: 'Established Web Standard',
      status: robotsMeta !== 'Not declared' ? 'pass' : 'info',
      detail: `Meta robots: "${robotsMeta}". Staging environments intentionally enforce noindex, nofollow.`,
    },
    {
      label: 'Experimental Agent Manifests (/llms.txt & /lab-manifest.json)',
      tier: 'Emerging Agent Convention',
      status: 'info',
      detail:
        'Community conventions—not W3C/IETF standards. Useful for developer tools and retrieval pipelines, never a substitute for static HTML & Schema.org.',
    },
  ];

  return {
    sourceLabel,
    title,
    metaDescription,
    robotsMeta,
    h1Count,
    headingOutline,
    landmarks,
    hasSkipLink,
    jsonLdBlocks,
    jsonLdTypes: Array.from(jsonLdTypes),
    jsonLdErrors,
    items,
  };
}

function parseJsonLdPayload(raw: string, typesOut: Set<string>, errorsOut: string[]): void {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed['@context']) {
      errorsOut.push('Missing @context property');
    }
    const collect = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      const obj = node as Record<string, unknown>;
      if (typeof obj['@type'] === 'string') {
        typesOut.add(obj['@type']);
      } else if (Array.isArray(obj['@type'])) {
        for (const t of obj['@type']) {
          if (typeof t === 'string') typesOut.add(t);
        }
      }
      if (Array.isArray(obj['@graph'])) {
        for (const item of obj['@graph']) collect(item);
      }
    };
    collect(parsed);
  } catch (err) {
    errorsOut.push(err instanceof Error ? err.message : 'Invalid JSON syntax');
  }
}

export function inspectLiveDocument(doc: Document): DiscoveryAuditReport {
  return analyzeHtmlSnippet(doc.documentElement.outerHTML, `Live DOM (${doc.location?.pathname || '/'})`);
}
