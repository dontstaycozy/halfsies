import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Chat apps only show a link's preview image when its address is complete. Vercel sets
 * VERCEL_PROJECT_PRODUCTION_URL during a build; set SITE_URL yourself to host elsewhere.
 */
function siteUrl(): Plugin {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: vercel } = process.env;
  const url = SITE_URL?.replace(/\/$/, '') ?? (vercel ? `https://${vercel}` : '');
  return { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url) };
}

/** The security headers Vercel sends, so `npm run preview` and the tests run under the same rules. */
function vercelHeaders(mode: string): Record<string, string> {
  const file = readFileSync(new URL('./vercel.json', import.meta.url), 'utf8');
  const list = JSON.parse(file).headers[0].headers as { key: string; value: string }[];
  const headers = Object.fromEntries(list.map(({ key, value }) => [key, value]));
  const { VITE_PEER_HOST: host, VITE_PEER_PORT: port = '443', VITE_PEER_SECURE } = loadEnv(mode, '.', 'VITE_PEER_');
  if (host) {
    const s = VITE_PEER_SECURE === 'false' ? '' : 's';
    const own = `http${s}://${host}:${port} ws${s}://${host}:${port}`;
    const policy = 'Content-Security-Policy';
    headers[policy] = headers[policy].replace('https://0.peerjs.com wss://0.peerjs.com', own);
  }
  return headers;
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), siteUrl()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Small fonts would otherwise end up inside the CSS, which the security policy doesn't allow.
  build: { assetsInlineLimit: 0 },
  preview: { headers: vercelHeaders(mode) },
  test: { include: ['src/**/*.test.ts'] },
}));
