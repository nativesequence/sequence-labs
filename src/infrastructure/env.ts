export type SiteEnv = 'staging' | 'production';

export interface SiteProfile {
  readonly env: SiteEnv;
  readonly isStaging: boolean;
  readonly siteName: string;
  readonly parentName: string;
  readonly canonicalOrigin: string;
  readonly robotsMeta: string;
  readonly xRobotsTag: string;
  readonly allowIndexing: boolean;
  readonly includeReviewRoute: boolean;
  readonly inquiryEndpoint: string;
  readonly stagingWorkerName: string;
  readonly stagingBannerLabel: string | null;
}

export const ISOLATION_GUARDRAILS = {
  workspaceRepo: 'nativesequence/sequence-labs',
  stagingWorkerName: 'sequence-labs-staging',
  protectedRepos: [
    'nativesequence/native-sequence',
    'nativesequence/native-sequence-antigravity',
    'nativesequence/native-sequence-preview',
    'nativesequence/veil-preview',
  ] as readonly string[],
  protectedProductionDomains: [
    'nativesequence.com',
    'www.nativesequence.com',
    'nativesequence.app',
    'thingsu.com',
  ] as readonly string[],
  protectedEmails: ['hello@nativesequence.com'] as readonly string[],
  stagingInquiryEndpoint: '/api/staging-lab-inquiry',
} as const;

export const PROFILES: Record<SiteEnv, SiteProfile> = {
  staging: {
    env: 'staging',
    isStaging: true,
    siteName: 'Sequence Labs',
    parentName: 'Native Sequence',
    canonicalOrigin: 'https://sequence-labs-staging.workers.dev',
    robotsMeta: 'noindex, nofollow',
    xRobotsTag: 'noindex, nofollow',
    allowIndexing: false,
    includeReviewRoute: true,
    inquiryEndpoint: '/api/staging-lab-inquiry',
    stagingWorkerName: 'sequence-labs-staging',
    stagingBannerLabel: 'ISOLATED STAGING ENVIRONMENT · NOINDEX / NOFOLLOW · DRY-RUN INQUIRY ENDPOINT',
  },
  production: {
    env: 'production',
    isStaging: false,
    siteName: 'Sequence Labs',
    parentName: 'Native Sequence',
    canonicalOrigin: 'https://labs.nativesequence.com',
    robotsMeta: 'index, follow',
    xRobotsTag: 'index, follow',
    allowIndexing: true,
    includeReviewRoute: false,
    inquiryEndpoint: '/api/lab-inquiry',
    stagingWorkerName: 'sequence-labs-staging',
    stagingBannerLabel: null,
  },
};

export function resolveSiteEnv(raw?: string): SiteEnv {
  return raw === 'production' ? 'production' : 'staging';
}

export function getSiteProfile(env: SiteEnv = 'staging'): SiteProfile {
  return PROFILES[env];
}
