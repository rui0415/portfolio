import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categoryIds } from './site';
import { patterns } from './lib/patterns';

const works = defineCollection({
  // "_" で始まるフォルダはサイトに出ない
  loader: glob({ pattern: '[^_]*/index.{md,mdx}', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      category: z.enum(categoryIds),
      /** 小さいほど前に並ぶ */
      order: z.number().default(100),
      /** 一覧で横幅いっぱいに表示する */
      featured: z.boolean().default(false),
      period: z.string().optional(),
      role: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      /** cover がないときに自動で描かれる絵柄 */
      pattern: z.enum(patterns).default('wave'),
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { works };
