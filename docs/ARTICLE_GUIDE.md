# 記事作成ガイド（人間・Claude共通）

記事の自動生成（ロードマップ Step 2）でも、このガイドとフロントマターのスキーマ（`src/content.config.ts`）が唯一のルールです。スキーマ違反・未登録のツールIDはビルドエラーになり、CIで検知されます。

## ファイル

- 場所：`src/content/posts/<slug>.md`
- slug：半角英小文字・数字・ハイフン（例：`notion-ai-review`）。URLは `/posts/<slug>/` になります。
- 雛形作成：`npm run new -- <slug> <category>`

## フロントマター

| キー | 必須 | 内容 |
| --- | --- | --- |
| `title` | ○ | 10〜60文字。メインキーワードを前半に。32文字前後が理想 |
| `description` | ○ | 50〜160文字。検索結果に表示される要約 |
| `pubDate` | ○ | 公開日 `YYYY-MM-DD`（日本時間） |
| `updatedDate` | | リライト時に更新 |
| `category` | ○ | `ai-chat` / `ai-writing` / `ai-image` / `productivity` / `guide`（`src/site.config.ts`） |
| `tags` | | 3〜5個。既存タグを優先して再利用 |
| `tools` | | 紹介ツールのID（`src/data/affiliates.json`）。記事末尾にツールカードを自動表示 |
| `sponsored` | | 広告リンクを含むなら `true`（既定）。冒頭に「PR」表記が出る |
| `faq` | | `q`/`a` の配列。FAQ構造化データとしても出力 |
| `sources` | | 事実確認に使った公式ページ（`title`/`url`） |
| `factCheckedAt` | | 料金・仕様を確認した日 |
| `generatedBy` | | `human` / `claude`（分析用、サイトには非表示） |
| `draft` | | `true` の間は本番に出ない |

## アフィリエイトリンク

本文では URL を直接書かず、**ツールIDで書きます**。

```md
[Notion](aff:notion)
```

- 提携中（`active: true` かつ `affiliateUrl` あり）なら広告URL＋`rel="sponsored"` に自動変換
- 未提携なら公式サイトへの通常リンク
- ASPの乗り換え・リンク差し替えは `src/data/affiliates.json` の1か所を変えるだけ
- 新しいツールを紹介するときは、まず `affiliates.json` にエントリを追加（`program` は `none`/`a8`/`moshimo`/`valuecommerce`/`afb`/`direct`）

## 本文の型

1. 導入（読者の悩み → この記事でわかること）。3〜5文
2. `## 結論`（先に答えを示す）
3. 本文 `##` 見出し 4〜7個。必要に応じて `###`
4. 比較記事は比較表を入れる
5. `## まとめ`（要点の箇条書き＋次の行動）
6. 関連記事への内部リンクを1つ以上

目安は3,000〜6,000文字。`h1` は書かない（タイトルから自動生成）。

## 守るべきルール（法令・審査対応）

- **ステマ規制**：広告リンクがある記事は `sponsored: true`。
- **景品表示法**：「最安」「No.1」「必ず稼げる」など根拠のない断定・誇大表現は禁止。
- **料金・仕様**：公式サイトで確認し、`factCheckedAt` と `sources` を必ず埋める。不確かな数値は書かず「公式サイトで確認」と案内。
- **実体験の捏造禁止**：使っていない機能を「使ってみた」と書かない。AIが書く場合は公式情報と一般的な使い方の解説にとどめる。
- デメリット・向いていない人も書く。
- 他サイトの文章・画像のコピーは禁止。画像は自作か公式のプレスキット等、利用許諾のあるもののみ。
