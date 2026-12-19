# AIツールラボ

AI・SaaSツールを比較・解説する日本語アフィリエイトブログです。[Astro](https://astro.build/) で作った静的サイトを Cloudflare Pages で配信します。

## はじめかた

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ に出力
```

Node.js 22.23 以上が必要です。

## よく触るファイル

| やりたいこと | ファイル |
| --- | --- |
| ブログ名・運営者名・SNS・お問い合わせフォームURLを変える | `src/site.config.ts` |
| 記事を書く | `src/content/posts/*.md`（ルールは [docs/ARTICLE_GUIDE.md](docs/ARTICLE_GUIDE.md)） |
| アフィリエイトリンクを登録・差し替える | `src/data/affiliates.json` |
| カテゴリを増やす | `src/site.config.ts` の `CATEGORIES` |

## アフィリエイトリンクの登録手順

1. A8.net・もしもアフィリエイト等で提携が承認されたら、広告リンクのURLをコピー
2. `src/data/affiliates.json` の該当ツールに `affiliateUrl`（A8の計測用画像があれば `impressionPixel`）を設定し、`active` を `true` に
3. PRを作成してマージすると、全記事のリンクが一括で広告リンクに切り替わります（`rel="sponsored"` も自動付与）

## Cloudflare Pages への公開手順

1. [Cloudflareダッシュボード](https://dash.cloudflare.com/) にログイン
2. **Workers & Pages** → **作成** → **Pages** タブ → **Gitに接続** を選択
3. GitHub を連携し、`ai-tools-blog` リポジトリを選択
4. ビルド設定
   - フレームワーク プリセット：`Astro`
   - ビルドコマンド：`npm run build`
   - ビルド出力ディレクトリ：`dist`
   - 本番ブランチ：`main`
5. **環境変数** に以下を追加
   - `NODE_VERSION` = `22`
   - `SITE_URL` = 公開URL（例：`https://ai-tools-blog.pages.dev`。独自ドメインを使う場合はそのURL）
6. **保存してデプロイ**。以後 main へのマージで自動公開、PRごとにプレビューURLも発行されます

独自ドメインを使う場合は、Pagesプロジェクトの **カスタムドメイン** から追加し、`SITE_URL` を変更して再デプロイしてください。

## 公開後にやること

- `src/site.config.ts` の `contactFormUrl` にGoogleフォームのURLを設定（ASP審査ではお問い合わせ手段が必要）
- [Google Search Console](https://search.google.com/search-console) にサイトを登録し、`/sitemap-index.xml` を送信
- Cloudflare Web Analytics を有効化（Pagesの **メトリクス** から）
- A8.net・もしもアフィリエイトにサイトを登録して審査を申請
