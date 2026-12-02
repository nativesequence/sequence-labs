import type { PageMeta } from '../content/types.js';
import type { SiteProfile } from '../infrastructure/env.js';

export function buildPageJsonLd(profile: SiteProfile, meta: PageMeta): Record<string, unknown> {
  const origin = profile.canonicalOrigin;
  const pageUrl = `${origin}${meta.path === '/' ? '/' : meta.path}`;
  const parentOrgId = 'https://nativesequence.com/#organization';
  const labOrgId = `${origin}/#research-organization`;
  const websiteId = `${origin}/#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': parentOrgId,
      name: 'Native Sequence',
      description:
        'Independent full-service, AI-enabled creative, growth, and technology agency based in Atlanta, Georgia.',
      founder: {
        '@type': 'Person',
        name: 'Christian Gregory',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Atlanta',
        addressRegion: 'GA',
        addressCountry: 'US',
      },
    },
    {
      '@type': 'ResearchOrganization',
      '@id': labOrgId,
      name: 'Sequence Labs',
      alternateName: 'Sequence Labs by Native Sequence',
      url: `${origin}/`,
      description:
        'Applied R&D laboratory, interactive experimentation studio, product incubator, and commercial innovation arm of Native Sequence.',
      parentOrganization: { '@id': parentOrgId },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Atlanta',
        addressRegion: 'GA',
        addressCountry: 'US',
      },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${origin}/`,
      name: 'Sequence Labs',
      publisher: { '@id': labOrgId },
      inLanguage: 'en-US',
    },
    {
      '@type': meta.schemaKind === 'SoftwareApplication' || meta.schemaKind === 'TechArticle' ? 'WebPage' : meta.schemaKind,
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': websiteId },
      about: { '@id': labOrgId },
      breadcrumb: { '@id': breadcrumbId },
      inLanguage: 'en-US',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: meta.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: `${origin}${crumb.path}`,
      })),
    },
  ];

  if (meta.schemaKind === 'SoftwareApplication' && meta.extraEntity) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${pageUrl}#software`,
      name: meta.extraEntity.name,
      description: meta.extraEntity.description,
      applicationCategory: meta.extraEntity.applicationCategory ?? 'DeveloperApplication',
      operatingSystem: 'Web Browser',
      url: pageUrl,
      creator: { '@id': labOrgId },
      softwareVersion: meta.extraEntity.maturity ?? 'Working Prototype',
    });
  }

  if (meta.schemaKind === 'TechArticle' && meta.extraEntity) {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${pageUrl}#article`,
      headline: meta.extraEntity.name,
      description: meta.extraEntity.description,
      articleSection: meta.extraEntity.articleSection ?? 'Applied R&D',
      url: pageUrl,
      author: { '@id': labOrgId },
      publisher: { '@id': labOrgId },
      inLanguage: 'en-US',
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
