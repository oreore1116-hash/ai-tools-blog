import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, file } from 'astro/loaders';
import { CATEGORY_IDS } from './site.config';

/**
 * 記事のフロントマター定義。
 * Claudeによる自動生成でもこのスキーマに沿っていればビルドが通ります（違反するとビルドエラーで検知）。
 * 詳しい書き方は docs/ARTICLE_GUIDE.md を参照。
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(10).max(60),
    description: z.string().min(50).max(160),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(CATEGORY_IDS),
    tags: z.array(z.string()).default([]),
    /** 記事で紹介するツール（src/data/affiliates.json の id）。記事末尾にツールカードが表示されます。 */
    tools: z.array(z.string()).default([]),
    /** 記事内に広告リンクを含むか。true の場合は冒頭に「PR」表記を表示（ステマ規制対応）。 */
    sponsored: z.boolean().default(true),
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    /** よくある質問。FAQ構造化データ（FAQPage）としても出力されます。 */
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    /** 事実確認に使った情報源（公式サイト等）。記事末尾に「参考」として表示。 */
    sources: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    /** 料金・仕様などの情報を確認した日付。 */
    factCheckedAt: z.coerce.date().optional(),
    /** 作成者の区別（自動化の運用分析用。サイト上には表示しません）。 */
    generatedBy: z.enum(['human', 'claude']).default('human'),
    draft: z.boolean().default(false),
  }),
});

/** アフィリエイトリンクの一元管理。src/data/affiliates.json を編集してください。 */
const affiliates = defineCollection({
  loader: file('src/data/affiliates.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    vendor: z.string(),
    officialUrl: z.url(),
    /** none=提携なし / a8=A8.net / moshimo=もしもアフィリエイト / valuecommerce / afb / direct=海外SaaS等の直接提携 */
    program: z.enum(['none', 'a8', 'moshimo', 'valuecommerce', 'afb', 'direct']),
    affiliateUrl: z.string().default(''),
    /** ASPが発行するインプレッション計測用の画像URL（A8等）。不要なら空文字。 */
    impressionPixel: z.string().default(''),
    /** true かつ affiliateUrl がある場合のみ広告リンクを使用。false なら公式URLへの通常リンク。 */
    active: z.boolean().default(false),
    note: z.string().default(''),
  }),
});

export const collections = { posts, affiliates };
