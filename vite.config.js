import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';
import { generatePages } from './scripts/generate-pages.mjs';

function pageScanPlugin() {
  const PAGES_DIR = path.resolve('src/pages');
  let debounceTimer = null;

  const isPageFile = (file) => {
    const normalized = path.resolve(file).replace(/\\/g, '/');
    const pagesNorm = PAGES_DIR.replace(/\\/g, '/');
    return normalized.startsWith(pagesNorm) && normalized.endsWith('.html');
  };

  return {
    name: 'page-scan',

    async buildStart() {
      await generatePages();
    },

    configureServer(server) {
      // dev: src/pages/*.html을 /pages/* 경로로 서빙
      server.middlewares.use('/pages', (req, res, next) => {
        const filePath = path.join(PAGES_DIR, req.url.split('?')[0]);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(filePath));
          return;
        }
        next();
      });

      generatePages().catch(err => console.error('[page-scan] 초기화 실패:', err));

      server.watcher.add(PAGES_DIR);

      server.watcher.on('all', (event, file) => {
        if (!['add', 'change', 'unlink'].includes(event)) return;
        if (!isPageFile(file)) return;

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          await generatePages();
          server.ws.send({ type: 'full-reload' });
        }, 150);
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  // dev: root(/) 서빙, preview/build: GitHub Pages 경로(/coding-list/)에 맞춤
  base: command === 'serve' ? '/' : '/coding-list/',
  plugins: [pageScanPlugin()],
}));
