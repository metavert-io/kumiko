// The page: `npx vite web` to work on it (127.0.0.1 only), `npx vite build web` for web/dist, a static site.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { daedala } from 'daedala/vite';

// (daedala/vite lets the dev server read `<root>/web` instead of the project when a project has no plugins: named here)
const project = fileURLToPath(new URL('..', import.meta.url));

// The picture a link shows when it is shared needs the site's whole address: SITE_URL=https://example.com/kumiko/ npm run build
const card = site => ({ name: 'kumiko:card', transformIndexHtml: () => !site ? [] : [['og:title', 'Kumiko'], ['og:description', 'Lanterns and a screen of Japanese wooden lattice in a tea room at dusk, and the patterns their light throws round it, traced live in the page.'], ['og:type', 'website'], ['og:url', site], ['og:image', new URL('card.jpg', site).href], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', 'A star of wooden lattice hanging in a dark tea room, lit from inside, its hemp-leaf pattern thrown over the walls and the ceiling']].map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })).concat({ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' }) });

export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  base: './',
  plugins: [daedala(), card(process.env.SITE_URL)],
  resolve: { dedupe: ['daedala'] },
  server: { host: '127.0.0.1', port: 4463, strictPort: true, fs: { allow: [project] } },
  preview: { host: '127.0.0.1', port: 4464, strictPort: true },
  build: { target: 'esnext', outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 4000 },
});
