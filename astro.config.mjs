// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { remarkAffiliateLinks } from './src/lib/remark-affiliate-links.mjs';

// 本番URL。Cloudflare Pages の環境変数 SITE_URL で上書きできます（独自ドメイン取得後に設定）。
const SITE_URL = process.env.SITE_URL ?? 'https://ai-tools-blog.pages.dev';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkAffiliateLinks],
  },
});
