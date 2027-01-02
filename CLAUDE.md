# CLAUDE.md

日本語のAI・SaaSツール紹介アフィリエイトブログ（Astro 静的サイト、Cloudflare Workersの静的アセットで配信。設定は wrangler.jsonc）。

## コマンド

- `npm run dev` 開発サーバー
- `npm run build` 本番ビルド（`dist/`）。スキーマ違反・未登録のアフィリエイトIDはここでエラーになる
- `npm run check` 型チェック
- `npm run new -- <slug> <category>` 記事の雛形作成

## 構成

- `src/content/posts/*.md` 記事。ルールは `docs/ARTICLE_GUIDE.md` に従うこと
- `src/content.config.ts` 記事フロントマターのスキーマ
- `src/data/affiliates.json` アフィリエイトリンクの一元管理。本文では `[名前](aff:id)` と書く
- `src/lib/remark-affiliate-links.mjs` `aff:` リンクの変換
- `src/site.config.ts` サイト名・運営者・カテゴリ・SNS
- `docs/TOPIC_BACKLOG.md` 記事ネタ帳（自動作成はここの上から順に書く）
- `docs/AUTOMATION.md` 記事の自動作成（定期実行）の手順書
- `src/data/social-posts.json` X・Threads の紹介文。投稿の仕組みは `docs/SOCIAL.md`
- `src/pages/` 固定ページ（about / privacy / disclaimer / contact）、一覧、RSS、robots.txt

## 運用ルール

- 記事追加・リライトはPRで行い、マージ＝公開（Cloudflare Workers Builds が main を自動デプロイ）
- 記事と承認済み案件の紹介リンクのPRは、`docs/AUTOMATION.md` の「自動マージの条件」をすべて満たせば Claude がマージする。それ以外のPRは人がマージする
- 記事を書くときは事実確認の出典を `sources` に残し、`generatedBy: claude` を付ける
- 広告表記（PR）・誇大表現の禁止など `docs/ARTICLE_GUIDE.md` の「守るべきルール」は必ず守る
