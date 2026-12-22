/**
 * サイト全体の設定。ブログ名・運営者情報・SNSはここだけを書き換えれば全ページに反映されます。
 */
export const SITE = {
  name: 'AIツールラボ',
  tagline: 'AI・SaaSツールの使い方・料金・比較をわかりやすく解説するブログ',
  description:
    'ChatGPT・Claude・Geminiなどの生成AIや、仕事を効率化するSaaSツールの使い方・料金・比較をわかりやすく解説します。',
  lang: 'ja',
  locale: 'ja_JP',
  author: {
    name: 'レオ',
    // プロフィールページ（/about/）に表示される紹介文
    bio: 'AI・SaaSツールを日々の仕事に取り入れている会社員ブロガー。実際に使ってみて良かったツールだけを紹介しています。',
  },
  // 運営開始日（プロフィール・プライバシーポリシーの制定日に使用）
  establishedAt: '2026-12-19',
  // お問い合わせフォームのURL（Googleフォーム等）。未設定の間はお問い合わせページに準備中と表示されます。
  contactFormUrl: 'https://forms.gle/aJkBKveWaDY5EuEL6',
  // Google Search Console の所有権確認用（HTMLタグの content の値）
  googleSiteVerification: 'HGwzbgutndLlzKLs7dtlAhD_gepjKTlw8hwbWhH5QHw',
  // Impact（PixVerse等のアフィリエイト）の所有権確認用（metaタグの value の値）
  impactSiteVerification: 'fdba9fec-f84d-4dce-b82f-537d0288058b',
  social: {
    x: '', // 例: 'aitoolslab_jp'（@なし）
    threads: '', // 例: 'aitoolslab_jp'
  },
  // 1ページあたりの記事数
  postsPerPage: 12,
  defaultOgImage: '/og-default.png',
} as const;

/** 記事カテゴリ。追加する場合はここに足すだけで一覧ページも自動生成されます。 */
export const CATEGORIES = {
  'ai-chat': { label: '対話型AI', description: 'ChatGPT・Claude・Geminiなどの対話型AIの使い方と比較' },
  'ai-writing': { label: 'AIライティング', description: '文章作成・ブログ執筆に使えるAIツール' },
  'ai-image': { label: '画像・動画生成AI', description: '画像生成・動画生成AIの使い方と比較' },
  productivity: { label: '業務効率化SaaS', description: 'タスク管理・ドキュメント・自動化など仕事を効率化するSaaS' },
  guide: { label: '選び方・入門', description: 'AI・SaaSツールの選び方や基礎知識' },
} as const;

export type CategoryId = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as [CategoryId, ...CategoryId[]];
