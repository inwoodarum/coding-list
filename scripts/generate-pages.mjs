import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(ROOT, 'src', 'pages');
const JSON_PATH = path.join(ROOT, 'public', 'data', 'pages.json');

function parseMeta(html) {
  const meta = {};
  const metaTagRegex = /<meta\b[^>]*>/gi;
  let tag;
  while ((tag = metaTagRegex.exec(html)) !== null) {
    const attrs = {};
    const attrRegex = /(\w+)=["']([^"']*)["']/g;
    let attr;
    while ((attr = attrRegex.exec(tag[0])) !== null) {
      attrs[attr[1]] = attr[2];
    }
    if (attrs.name && attrs.content !== undefined) {
      meta[attrs.name] = attrs.content;
    }
  }
  return meta;
}

function formatDate(d) {
  return d.toISOString().slice(0, 10);
}

export async function generatePages() {
  const dataDir = path.dirname(JSON_PATH);
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  let existing = { project: 'Sample Project v1.0', pages: [] };
  if (fs.existsSync(JSON_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(JSON_PATH, 'utf-8'));
    } catch {
      console.warn('[page-scan] pages.json 파싱 실패 — 새로 생성합니다');
    }
  }

  const byFilename = new Map(existing.pages.map(p => [p.filename, p]));
  let maxId = existing.pages.reduce((m, p) => Math.max(m, p.id ?? 0), 0);

  const files = fs.readdirSync(PAGES_DIR)
    .filter(f => f.endsWith('.html'))
    .sort();

  const pages = files.map(file => {
    const filePath = path.join(PAGES_DIR, file);
    const html = fs.readFileSync(filePath, 'utf-8');
    const meta = parseMeta(html);
    const stat = fs.statSync(filePath);
    const prev = byFilename.get(file);
    const isNew = !prev;

    const id = prev?.id ?? ++maxId;

    // date: meta tag > 기존 pages.json > 신규 파일이면 mtime, 아니면 빈값
    const date = meta.date ?? (prev?.date || (isNew ? formatDate(stat.mtime) : ''));

    return {
      id,
      category: meta.category ?? prev?.category ?? '',
      name:     meta.name     ?? prev?.name     ?? file.replace('.html', ''),
      filename: file,
      url:      `/pages/${file}`,
      status:   meta.status   ?? prev?.status   ?? '대기',
      date,
      author:   meta.author   ?? prev?.author   ?? '',
      note:     meta.note     ?? prev?.note     ?? '',
    };
  });

  pages.sort((a, b) => a.id - b.id);

  const output = { project: existing.project, pages };
  fs.writeFileSync(JSON_PATH, JSON.stringify(output, null, 2) + '\n', 'utf-8');
  console.log(`[page-scan] ${pages.length}개 페이지 스캔 완료 → public/data/pages.json`);
}

// 직접 실행: node scripts/generate-pages.mjs
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generatePages();
}
