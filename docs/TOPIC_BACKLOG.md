# 記事ネタ帳（トピックバックログ）

記事の自動作成（`docs/AUTOMATION.md`）は、この表の **上から順に `todo` を1つ** 選んで書きます。
人が編集してもOKです。書いてほしいネタは `todo` で上のほうに足し、書かせたくないネタは `skip` にしてください。

- `status`：`todo`（未着手）/ `pr`（PRを出した＝レビュー待ち）/ `done`（公開済み）/ `skip`（書かない）
- `slug`：記事ファイル名（`src/content/posts/<slug>.md`）。URLは `/posts/<slug>/`
- `keyword`：狙う検索キーワード（メインキーワードを先頭に）
- `tools`：紹介するツールID（`src/data/affiliates.json`。無ければ記事作成時に追加）
- 同じ・ほぼ同じキーワードの記事は2本書かない（重複チェックは既存記事のタイトル・キーワードと比べる）

| status | slug | keyword | category | tools | メモ |
| --- | --- | --- | --- | --- | --- |
| done | how-to-choose-ai-tools | AIツール 選び方 | guide | chatgpt, claude, gemini | 初期記事 |
| done | chatgpt-claude-gemini-comparison | ChatGPT Claude Gemini 比較 | ai-chat | chatgpt, claude, gemini | 初期記事 |
| done | notion-ai-guide | Notion AI 料金 できること | productivity | notion | Notionは公式パートナー制度あり |
| done | ai-meeting-minutes-tools | AI 議事録 ツール 比較 | productivity | notta, notion | 国内ASPで扱いのあるツールが多いジャンル |
| done | canva-ai-features | Canva AI 使い方 | ai-image | canva | Canva公式アフィリエイトは新規受付停止中（2026-12時点） |
| done | chatgpt-plans-comparison | ChatGPT 有料プラン 違い | ai-chat | chatgpt | 料金は必ず公式で確認 |
| done | claude-plans-comparison | Claude 料金プラン 比較 | ai-chat | claude | 料金は必ず公式で確認 |
| done | chatgpt-prompt-basics | ChatGPT プロンプト 書き方 コツ | guide | chatgpt, claude, gemini | 初心者向け入門 |
| pr | ai-image-generator-comparison | 画像生成AI 比較 おすすめ | ai-image | chatgpt, gemini, canva, adobe-firefly, midjourney, comfy-cloud | 商用利用の可否を必ず書く |
| todo | gemini-google-workspace | Gemini Gmail ドキュメント 使い方 | productivity | gemini | Google Workspaceとの連携 |
| todo | ai-slide-tools | AI スライド 作成 ツール | productivity | gamma, ahaslides | Gamma等。料金・日本語対応を比較。AhaSlides（提携済み、クイズ・投票付きプレゼン）も候補 |
| todo | ai-writing-tools-comparison | AIライティングツール 比較 | ai-writing |  | 国内ASP取り扱いツールを優先して調査 |
| todo | perplexity-guide | Perplexity 使い方 | ai-chat |  | 検索AI。出典表示の仕組みを解説 |
| todo | microsoft-copilot-guide | Microsoft Copilot 使い方 無料 | ai-chat |  | 個人向けと法人向けの違い |
| todo | ai-translation-tools | AI翻訳 ツール 比較 DeepL | ai-writing |  | DeepLと対話型AIの使い分け |
| done | ai-video-generator-comparison | 動画生成AI 比較 | ai-image | pixverse, google-flow, runway, kling, adobe-firefly | 商用利用・料金体系を比較 |
| todo | ai-business-security | 生成AI 仕事 情報漏えい 対策 | guide | chatgpt, claude, gemini | 学習へのデータ利用設定など |
| todo | zapier-ai-automation | Zapier AI 自動化 | productivity | make | ノーコード自動化。Make（提携済み）との比較も入れる |
| done | ai-form-builder-tools | AI フォーム作成 ツール Googleフォーム 比較 | productivity | jotform, google-forms, tally, typeform | Jotform（提携済み）とGoogleフォーム等を比較。料金・日本語対応・無料枠を公式で確認 |
