/**
 * 기존 pages.json 데이터를 HTML 파일의 meta 태그로 일괄 이전.
 * 최초 1회만 실행: npm run migrate
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(ROOT, 'src', 'pages');
const JSON_PATH = path.join(ROOT, 'public', 'data', 'pages.json');

const { pages } = JSON.parse(fs.readFileSync(JSON_PATH, 'utf-8'));

let updated = 0;
let skipped = 0;

for (const page of pages) {
  const filePath = path.join(PAGES_DIR, page.filename);
  if (!fs.existsSync(filePath)) {
    console.log(`[skip] ${page.filename} — 파일 없음`);
    skipped++;
    continue;
  }

  let html = fs.readFileSync(filePath, 'utf-8');

  if (html.includes('name="category"')) {
    console.log(`[skip] ${page.filename} — 이미 meta 태그 존재`);
    skipped++;
    continue;
  }

  const tags = [
    `  <meta name="category" content="${page.category}">`,
    `  <meta name="name" content="${page.name}">`,
    `  <meta name="status" content="${page.status}">`,
    `  <meta name="author" content="${page.author}">`,
    `  <meta name="note" content="${page.note}">`,
  ];
  if (page.date) {
    tags.push(`  <meta name="date" content="${page.date}">`);
  }

  const injected = html.replace(
    /(<meta\b[^>]+charset[^>]*>)/i,
    `$1\n${tags.join('\n')}`
  );

  if (injected === html) {
    console.log(`[warn] ${page.filename} — charset meta 미발견, 건너뜀`);
    skipped++;
    continue;
  }

  fs.writeFileSync(filePath, injected, 'utf-8');
  console.log(`[done] ${page.filename}`);
  updated++;
}

console.log(`\n완료: ${updated}개 업데이트, ${skipped}개 건너뜀`);
