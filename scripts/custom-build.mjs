/**
 * Vite 8 + Rolldown native binary crashes on Windows 10 + Node 24.
 * This script replaces `vite build` using Rolldown and LightningCSS directly.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { rolldown } from 'rolldown';
import { transform } from 'lightningcss';
import { generatePages } from './generate-pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');
const ASSETS = path.join(DIST, 'assets');

// GitHub Pages 배포 경로. 저장소 이름과 일치해야 함.
const BASE_PATH = '/coding-list';

const hash8 = (str) => crypto.createHash('sha256').update(str).digest('hex').slice(0, 8);

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

async function build() {
  console.log('[custom-build] 빌드 시작...');

  // 1. dist/assets 초기화 (fs.rmSync은 Rolldown native + Node 24 조합에서 크래시 발생)
  fs.mkdirSync(ASSETS, { recursive: true });
  if (fs.existsSync(ASSETS)) {
    for (const f of fs.readdirSync(ASSETS)) {
      fs.unlinkSync(path.join(ASSETS, f));
    }
  }

  // 2. pages.json 생성
  await generatePages();

  // 3. JS 번들링
  const bundle = await rolldown({
    input: path.join(SRC, 'coding-list/js/main.js'),
    cwd: ROOT,
    resolve: { extensions: ['.js'] },
  });

  const { output } = await bundle.generate({
    format: 'es',
    minify: true,
  });

  const jsChunk = output.find(o => o.type === 'chunk' && o.isEntry);
  const jsCode = jsChunk.code;
  const jsHash = hash8(jsCode);
  const jsFileName = `index-${jsHash}.js`;
  fs.writeFileSync(path.join(ASSETS, jsFileName), jsCode, 'utf-8');
  console.log(`[custom-build] JS 번들: assets/${jsFileName} (${jsCode.length} bytes)`);

  // 4. CSS 처리
  const cssFiles = [
    'reset.css', 'variables.css', 'layout.css', 'components.css', 'responsive.css',
  ].map(f => path.join(SRC, 'coding-list/css', f));

  let combinedCss = '';
  for (const f of cssFiles) {
    combinedCss += fs.readFileSync(f, 'utf-8') + '\n';
  }

  const { code: processedCss } = transform({
    filename: 'index.css',
    code: Buffer.from(combinedCss),
    minify: true,
  });

  const cssCode = processedCss.toString();
  const cssHash = hash8(cssCode);
  const cssFileName = `index-${cssHash}.css`;
  fs.writeFileSync(path.join(ASSETS, cssFileName), cssCode, 'utf-8');
  console.log(`[custom-build] CSS 번들: assets/${cssFileName} (${cssCode.length} bytes)`);

  // 5. public 복사 (favicon, icons, data/pages.json)
  copyDirSync(PUBLIC, DIST);

  // 6. index.html 생성
  const srcHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const distHtml = srcHtml
    .replace(
      /<link\s+rel="stylesheet"[^>]*\/src\/coding-list\/css\/[^>]*>\s*/g,
      '',
    )
    .replace(
      /<script\s+type="module"[^>]*\/src\/coding-list\/js\/main\.js[^>]*><\/script>/,
      '',
    )
    .replace(
      "var __BASE_PATH__ = '';",
      `var __BASE_PATH__ = '${BASE_PATH}';`,
    )
    .replace(
      '</head>',
      `  <script type="module" crossorigin src="${BASE_PATH}/assets/${jsFileName}"></script>\n  <link rel="stylesheet" crossorigin href="${BASE_PATH}/assets/${cssFileName}">\n</head>`,
    );

  fs.writeFileSync(path.join(DIST, 'index.html'), distHtml, 'utf-8');
  console.log('[custom-build] index.html 생성 완료');

  console.log('[custom-build] 빌드 성공!');
}

build().catch(err => {
  console.error('[custom-build] 빌드 실패:', err);
  process.exit(1);
});
