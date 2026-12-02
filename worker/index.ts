interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
  SITE_ENV?: string;
  STAGING_NON_DELIVERY?: string;
}

export interface StagingInquiryPayload {
  name?: string;
  email?: string;
  organization?: string;
  sprintShape?: string;
  objective?: string;
  sourceContext?: string;
}

export function validateStagingInquiry(body: StagingInquiryPayload): {
  ok: boolean;
  status: number;
  response: Record<string, unknown>;
} {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const organization = typeof body.organization === 'string' ? body.organization.trim() : '';
  const sprintShape = typeof body.sprintShape === 'string' ? body.sprintShape.trim() : 'feasibility-readiness';
  const objective = typeof body.objective === 'string' ? body.objective.trim() : '';
  const sourceContext = typeof body.sourceContext === 'string' ? body.sourceContext.trim() : '';

  const errors: string[] = [];
  if (name.length < 2) errors.push('name must be at least 2 characters');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email must be a valid email address');
  if (organization.length < 2) errors.push('organization must be at least 2 characters');
  if (objective.length < 12) errors.push('objective must be at least 12 characters');

  if (errors.length > 0) {
    return {
      ok: false,
      status: 400,
      response: {
        ok: false,
        mode: 'staging-dry-run',
        deliveredExternalEmail: false,
        writtenToProductionCrm: false,
        error: errors.join('; '),
      },
    };
  }

  return {
    ok: true,
    status: 200,
    response: {
      ok: true,
      mode: 'staging-dry-run',
      receiptId: `SL-STG-${Date.now().toString(36).toUpperCase()}`,
      receivedAt: new Date().toISOString(),
      deliveredExternalEmail: false,
      writtenToProductionCrm: false,
      notice:
        'Isolated staging endpoint validated your sprint brief. No external email was transmitted and no production systems were touched.',
      summary: {
        name,
        organization,
        sprintShape,
        objectiveChars: objective.length,
        hasPrefilledContext: sourceContext.length > 0,
      },
    },
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const isStaging = (env.SITE_ENV || 'staging') !== 'production';

    if (url.pathname === '/api/staging-lab-inquiry') {
      if (request.method !== 'POST') {
        return new Response(
          JSON.stringify({
            ok: false,
            mode: 'staging-dry-run',
            deliveredExternalEmail: false,
            error: 'Method not allowed; use POST with application/json.',
          }),
          {
            status: 405,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'X-Robots-Tag': 'noindex, nofollow',
              'Cache-Control': 'no-store',
            },
          },
        );
      }

      let payload: StagingInquiryPayload = {};
      try {
        payload = (await request.json()) as StagingInquiryPayload;
      } catch {
        return new Response(
          JSON.stringify({
            ok: false,
            mode: 'staging-dry-run',
            deliveredExternalEmail: false,
            error: 'Invalid JSON request body.',
          }),
          {
            status: 400,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'X-Robots-Tag': 'noindex, nofollow',
              'Cache-Control': 'no-store',
            },
          },
        );
      }

      const result = validateStagingInquiry(payload);
      return new Response(JSON.stringify(result.response, null, 2), {
        status: result.status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'no-store',
        },
      });
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResponse.headers);
    headers.set('X-Robots-Tag', isStaging ? 'noindex, nofollow' : 'index, follow');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};
