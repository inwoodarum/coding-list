import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src', 'pages');
const DEST = path.join(ROOT, 'dist', 'pages');

fs.mkdirSync(DEST, { recursive: true });

const files = fs.readdirSync(SRC).filter(f => f.endsWith('.html'));
for (const file of files) {
  fs.copyFileSync(path.join(SRC, file), path.join(DEST, file));
}
console.log(`[copy-pages] ${files.length}개 페이지 → dist/pages/ 복사 완료`);
