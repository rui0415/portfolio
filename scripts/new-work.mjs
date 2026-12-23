// 使い方: npm run new my-app
import { cp, access } from 'node:fs/promises';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('英小文字・数字・ハイフンで名前を指定してください。例: npm run new my-app');
  process.exit(1);
}

const works = new URL('../src/content/works/', import.meta.url);
const target = new URL(`${slug}/`, works);
if (await access(target).then(() => true, () => false)) {
  console.error(`src/content/works/${slug} はすでにあります。`);
  process.exit(1);
}

await cp(new URL('_template/', works), target, { recursive: true });
console.log(`src/content/works/${slug}/index.mdx を作りました。
画像・PDF・動画は同じフォルダに置いてください。公開するときは draft: true の行を消します。`);
