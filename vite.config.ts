import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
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

export default defineConfig({
  plugins: [react(), siteUrl()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.ts'] },
});
