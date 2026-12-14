import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Readable } from 'node:stream';

// Load local .env file natively without external packages
const envPaths = [
  join(process.cwd(), '.env'),
  join(import.meta.dirname, '../../.env'),
  join(import.meta.dirname, '../.env'),
];

for (const envPath of envPaths) {
  if (existsSync(envPath)) {
    try {
      const envContent = readFileSync(envPath, 'utf8');
      for (const line of envContent.split('\n')) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
          const key = match[1];
          let val = match[2] || '';
          val = val.replace(/^['"]|["']$/g, '').trim();
          if (key && !process.env[key]) {
            process.env[key] = val;
          }
        }
      }
      break;
    } catch {
      /* ignore */
    }
  }
}

const possibleBrowserPaths = [
  join(import.meta.dirname, '../browser'),
  join(import.meta.dirname, '../../dist/app/browser'),
  join(process.cwd(), 'dist/app/browser'),
  join(process.cwd(), 'public'),
];

const browserDistFolder = possibleBrowserPaths.find((p) => existsSync(join(p, 'index.html'))) || possibleBrowserPaths[0];

const app = express();
app.set('trust proxy', true);
const configuredAppUrl = process.env['APP_URL']?.trim();
const configuredAppHost = configuredAppUrl?.match(/^https?:\/\//i)
  ? new URL(configuredAppUrl).hostname
  : undefined;
const angularApp = new AngularNodeAppEngine({
  allowedHosts: [...new Set(['localhost', '127.0.0.1', ...(configuredAppHost ? [configuredAppHost] : [])])],
});

const rawDotnetApiUrl = (process.env['DOTNET_API_URL'] ?? '')
  .trim()
  .replace(/^["']|["']$/g, '')
  .replace(/\/+$/, '');
const dotnetApiUrl = /^https?:\/\//i.test(rawDotnetApiUrl) ? rawDotnetApiUrl : '';

/**
 * Reenvía las solicitudes `/api` a la API .NET, conservando método, cabeceras y cuerpo.
 * Responde con 503 si falta la URL de destino y con 502 si el servicio remoto falla.
 */
app.use('/api', async (req, res) => {
  if (!dotnetApiUrl) {
    res.status(503).json({
      title: 'DOTNET_API_URL_NOT_CONFIGURED',
      status: 503,
      detail: 'Configura DOTNET_API_URL para conectar con la API .NET.',
    });
    return;
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
  try {
    const targetUrl = `${dotnetApiUrl}${req.originalUrl}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined || key.toLowerCase() === 'host') continue;
      headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    }

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: hasBody ? (Readable.toWeb(req) as BodyInit) : undefined,
      signal: AbortSignal.timeout(10000),
      ...(hasBody ? ({ duplex: 'half' } as Record<string, unknown>) : {}),
    });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'transfer-encoding') return;
      res.setHeader(key, value);
    });

    const arrayBuf = await upstream.arrayBuffer();
    res.send(Buffer.from(arrayBuf));
  } catch (error) {
    console.error('No se pudo conectar con la API .NET:', error);
    res.status(502).json({
      title: 'UPSTREAM_UNAVAILABLE',
      status: 502,
      detail: 'La API .NET no respondió a la solicitud.',
    });
  }
});

/**
 * Serve static files from browser dist folder
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application with resilient index.html fallback.
 */
app.use((req, res) => {
  angularApp
    .handle(req)
    .then((response) => {
      if (response && response.status < 400) {
        writeResponseToNodeResponse(response, res);
      } else {
        res.sendFile(join(browserDistFolder, 'index.html'));
      }
    })
    .catch(() => {
      res.sendFile(join(browserDistFolder, 'index.html'));
    });
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
