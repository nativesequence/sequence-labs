import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const DIST_DIR = resolve(process.cwd(), process.env.PREVIEW_DIR || 'dist');
const PORT = Number.parseInt(process.env.PORT || '4173', 10);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webm': 'video/webm',
};

function handleStagingInquiry(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ ok: false, mode: 'staging-dry-run', deliveredExternalEmail: false, error: 'Method not allowed' }));
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 64 * 1024) req.destroy();
  });
  req.on('end', () => {
    try {
      const parsed = JSON.parse(body || '{}');
      const name = String(parsed.name || '').trim();
      const email = String(parsed.email || '').trim();
      const organization = String(parsed.organization || '').trim();
      const sprintShape = String(parsed.sprintShape || 'feasibility-readiness').trim();
      const objective = String(parsed.objective || '').trim();
      const sourceContext = String(parsed.sourceContext || '').trim();

      if (name.length < 2 || !email.includes('@') || organization.length < 2 || objective.length < 12) {
        res.writeHead(400, {
          'Content-Type': 'application/json; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        });
        res.end(
          JSON.stringify({
            ok: false,
            mode: 'staging-dry-run',
            deliveredExternalEmail: false,
            writtenToProductionCrm: false,
            error: 'Validation failed: name, valid email, organization, and objective (>= 12 chars) are required.',
          }),
        );
        return;
      }

      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      });
      res.end(
        JSON.stringify(
          {
            ok: true,
            mode: 'staging-dry-run',
            receiptId: `SL-STG-${Date.now().toString(36).toUpperCase()}`,
            receivedAt: new Date().toISOString(),
            deliveredExternalEmail: false,
            writtenToProductionCrm: false,
            notice: 'Isolated local staging preview validated your sprint brief without sending external email.',
            summary: {
              name,
              organization,
              sprintShape,
              objectiveChars: objective.length,
              hasPrefilledContext: sourceContext.length > 0,
            },
          },
          null,
          2,
        ),
      );
    } catch {
      res.writeHead(400, {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
      });
      res.end(JSON.stringify({ ok: false, mode: 'staging-dry-run', deliveredExternalEmail: false, error: 'Invalid JSON' }));
    }
  });
}

export function startPreviewServer(port = PORT) {
  const server = createServer((req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    if (url.pathname === '/api/staging-lab-inquiry') {
      handleStagingInquiry(req, res);
      return;
    }

    const cleanPath = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    let candidate = join(DIST_DIR, cleanPath);

    if (existsSync(candidate) && statSync(candidate).isDirectory()) {
      candidate = join(candidate, 'index.html');
    } else if (!existsSync(candidate) && existsSync(join(DIST_DIR, cleanPath, 'index.html'))) {
      candidate = join(DIST_DIR, cleanPath, 'index.html');
    }

    const commonHeaders = {
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };

    if (existsSync(candidate) && statSync(candidate).isFile()) {
      const ext = extname(candidate);
      res.writeHead(200, {
        ...commonHeaders,
        'Content-Type': MIME[ext] || 'application/octet-stream',
      });
      res.end(readFileSync(candidate));
      return;
    }

    const notFound = join(DIST_DIR, '404.html');
    res.writeHead(404, {
      ...commonHeaders,
      'Content-Type': 'text/html; charset=utf-8',
    });
    res.end(existsSync(notFound) ? readFileSync(notFound) : '404 Not Found');
  });

  return new Promise((resolvePromise) => {
    server.listen(port, '127.0.0.1', () => {
      resolvePromise(server);
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startPreviewServer(PORT).then(() => {
    console.log(`[preview-server] Serving ${DIST_DIR} on http://127.0.0.1:${PORT} (staging headers + /api/staging-lab-inquiry active)`);
  });
}
