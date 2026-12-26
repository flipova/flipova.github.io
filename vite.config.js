import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { flipovaPwa } from '@flipova/assets/tools/assets/pwa.mjs';
import react from '@vitejs/plugin-react';
import { parse } from 'yaml';

const LINKS = new URL('./links.yaml', import.meta.url);
const VIRTUAL = 'virtual:flipova-links';
const REFERENCE = 'virtual:flipova-api-reference';
const SNAPSHOT = new URL('./api-reference/snapshot.json', import.meta.url);

/**
 * links.yaml is the one place where the tools, their packages and their addresses are written. This plugin hands it to
 * the page as a module, so the page never carries a second copy and a change of the file is a change of the site.
 */
function links() {
  return {
    name: 'flipova-links',
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
    load(id) {
      if (id !== `\0${VIRTUAL}`) return null;
      this.addWatchFile(LINKS.pathname);
      return `export default ${JSON.stringify(parse(readFileSync(LINKS, 'utf8')))};`;
    },
  };
}

/**
 * The API reference (https://flipova.github.io/api-reference): read from the API at build time
 * (API_REFERENCE_URL, default https://api.flipova.fr/reference.json), so the published guides and routes are those of the
 * deployed API. When it cannot be reached, the copy committed in api-reference/snapshot.json is used, and the page says so.
 */
function apiReference() {
  let cached;
  return {
    name: 'flipova-api-reference',
    resolveId: (id) => (id === REFERENCE ? `\0${REFERENCE}` : null),
    async load(id) {
      if (id !== `\0${REFERENCE}`) return null;
      if (!cached) {
        const url = process.env.API_REFERENCE_URL || 'https://api.flipova.fr/reference.json';
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
          const live = res.ok ? await res.json() : null;
          if (!live?.pages?.length || !live?.openapi?.paths) throw new Error('not a reference');
          cached = { reference: live, snapshot: null };
        } catch {
          const copy = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
          cached = { reference: copy, snapshot: copy.taken ?? '' };
          this.warn(`API reference: ${url} not reachable, the copy of ${copy.taken} is used`);
        }
      }
      return `export default ${JSON.stringify(cached)};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), flipovaPwa({ service: 'developers', description: 'Les projets, la documentation et l’API de Flipova.' }), links(), apiReference()],
  build: { rollupOptions: { input: { main: 'index.html', api: 'api-reference/index.html' } } },
  base: '/',
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{js,jsx}'],
  },
});
