import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';

/** 公開する作品を並び順に返す。下書きは開発中だけ見える */
export async function getWorks() {
  const works = await getCollection('works', ({ data }) => import.meta.env.DEV || !data.draft);
  return works.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

const images = import.meta.glob<ImageMetadata>(
  '/src/content/works/*/*.{png,jpg,jpeg,webp,avif,gif,PNG,JPG,JPEG}',
  { eager: true, import: 'default' },
);
const files = import.meta.glob<string>('/src/content/works/*/*.{svg,pdf,mp4,webm,mov}', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

export type WorkFile =
  | { kind: 'image'; image: ImageMetadata }
  | { kind: 'svg' | 'slides' | 'video'; url: string };

export function getWorkFile(slug: string, name: string): WorkFile | undefined {
  const path = `/src/content/works/${slug}/${name}`;
  if (images[path]) return { kind: 'image', image: images[path] };
  const url = files[path];
  if (!url) return undefined;
  if (/\.pdf$/i.test(name)) return { kind: 'slides', url };
  if (/\.svg$/i.test(name)) return { kind: 'svg', url };
  return { kind: 'video', url };
}

/** 作品フォルダにあるメディアのうち、本文でも表紙でも使われていないもの */
export function getUnusedFiles(slug: string, body: string): string[] {
  const used = body.replace(/\{\/\*[\s\S]*?\*\/\}/g, ''); // コメントの中は数えない
  const dir = `/src/content/works/${slug}/`;
  return [...Object.keys(images), ...Object.keys(files)]
    .filter((path) => path.startsWith(dir))
    .map((path) => path.slice(dir.length))
    .filter((name) => !/^cover\./i.test(name) && !used.includes(name))
    .sort((a, b) => a.localeCompare(b, 'ja', { numeric: true }));
}
