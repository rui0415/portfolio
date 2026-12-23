import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 独自ドメインを使うときはここを変更する
  site: 'https://rui0415-portfolio.vercel.app',
  integrations: [mdx(), sitemap()],
});
