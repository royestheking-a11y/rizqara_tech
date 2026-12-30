
import { build, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { createRequire } from 'module';
import fs from 'fs/promises';
import { Writable } from 'stream';
import { pathToFileURL } from 'url';

const require = createRequire(path.join(__dirname, 'vite.config.ts'));
const { injectHome } = require('./server/home-seo.js');
const { PAGES_FILE, placePage } = require('./server/prerendered.js');

// Pages whose text ships with the site. Pages that depend on the database get their text from server/render.js.
const staticPages: string[] = ['/', '/about', '/contact', '/services', '/projects', '/case-studies', '/blog', '/videos', '/team', '/founder', '/why-choose-us',
  '/guarantee', '/vision-2030', '/ai-agent', '/registered-company', '/estimate', '/build', '/academy', '/academy/responsive-web-sample', '/privacy-policy', '/terms-of-service',
  require('./shared/restaurant-service.json').path, ...require('./shared/international-pages.json').map((page: { path: string }) => page.path)];

/** After the build, renders those pages to HTML and puts the homepage's text straight into index.html. */
function prerenderPages(): Plugin {
  let outDir = '';
  let serverBuild = false;
  return {
    name: 'prerender-pages', apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); serverBuild = Boolean(config.build.ssr); },
    async closeBundle() {
      if (serverBuild) return;
      const work = path.join(__dirname, 'build/prerender');
      await build({ configFile: path.join(__dirname, 'vite.config.ts'), logLevel: 'warn', build: { ssr: 'src/prerender.tsx', outDir: work, emptyOutDir: true, copyPublicDir: false } });
      const { renderPath } = await import(pathToFileURL(path.join(work, 'prerender.mjs')).href);
      const render = (route: string) => new Promise<string>((resolve, reject) => {
        let html = '';
        renderPath(route, new Writable({ write(chunk, _encoding, done) { html += chunk; done(); }, final(done) { resolve(html); done(); } }), reject);
      });
      const pages: Record<string, string> = {};
      // Entrance animations start hidden and need JavaScript to finish, so the sent text drops that first state.
      for (const route of staticPages) pages[route] = (await render(route)).replace(/ style="opacity:0(?:;transform:[^";]*)?"/g, '');
      const index = path.join(outDir, 'index.html');
      const shell = await fs.readFile(index, 'utf8');
      // A page in its own file has its own styles too. Any style file whose class names the text uses, and the main one lacks, is linked ahead of it.
      const names = (css: string) => new Set(Array.from(css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g), match => match[1]));
      const styles = await Promise.all((await fs.readdir(path.join(outDir, 'assets'))).filter(file => file.endsWith('.css'))
        .map(async file => ({ href: `/assets/${file}`, names: names(await fs.readFile(path.join(outDir, 'assets', file), 'utf8')) })));
      const shared = new Set(styles.filter(style => shell.includes(style.href)).flatMap(style => [...style.names]));
      for (const route of staticPages) {
        const used = new Set(Array.from(pages[route].matchAll(/ class="([^"]*)"/g), match => match[1].split(/\s+/)).flat());
        const own = styles.filter(style => !shell.includes(style.href) && [...style.names].some(name => used.has(name) && !shared.has(name)));
        pages[route] = own.map(style => `<link rel="stylesheet" crossorigin href="${style.href}">`).join('') + pages[route];
      }
      await fs.writeFile(path.join(outDir, PAGES_FILE), JSON.stringify({ shell, pages }));
      await fs.writeFile(index, placePage(shell, '/', pages['/']));
      console.log(`Rendered ${staticPages.length} pages to HTML`);
    },
  };
}

export default defineConfig({
  plugins: [react(), { name: 'homepage-search-content', apply: 'build', transformIndexHtml: { order: 'post', handler: (html: string) => injectHome(html) } }, prerenderPages()],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  ssr: { noExternal: ['react-helmet-async'] },
  build: {
    target: 'esnext',
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id)) return 'vendor-react';
            if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'vendor-motion';
            return undefined;
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      }
    }
  },
});