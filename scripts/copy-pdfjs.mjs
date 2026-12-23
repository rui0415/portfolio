// PDFスライドの日本語フォント表示に必要なデータを public/ にコピーする
import { cp, mkdir } from 'node:fs/promises';

const from = new URL('../node_modules/pdfjs-dist/', import.meta.url);
const to = new URL('../public/pdfjs/', import.meta.url);

await mkdir(to, { recursive: true });
for (const dir of ['cmaps', 'standard_fonts', 'wasm']) {
  await cp(new URL(dir, from), new URL(dir, to), { recursive: true });
}
