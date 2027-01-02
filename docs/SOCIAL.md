# SNS自動投稿（Threads・X）

公開済みの記事を、古い順に1日1本ずつ紹介します。Threads は Buffer での予約、X は GitHub Actions からの投稿です（X はまだ無効）。

## 紹介文

`src/data/social-posts.json` に記事ごとに1件書きます。

| キー | 内容 |
| --- | --- |
| `slug` | 記事のslug |
| `x` | Xの本文。日本語で110文字くらいまで |
| `threads` | Threadsの本文。350文字くらいまで |
| `topic` | Threadsのトピック（1つ、任意） |

- URLと「※記事内に広告を含みます」は自動で付くので書かない。
- 記事に書いてあることだけを書く。`docs/ARTICLE_GUIDE.md` の「守るべきルール」はSNSでも同じ（体験談の捏造、「最安」「No.1」などの禁止）。
- 記事ごとに違う文にする。Xは似た投稿の繰り返しを禁止している。
- 検査は `node scripts/social-post.mjs --check`。

## Threads：Buffer で予約する手順

投稿先は Threads の `@aitoolslabo` だけ。**同じ Buffer にある YouTube と TikTok のチャンネルは別の用途なので、投稿の作成・変更・削除を一切しない。**

1. `main` の最新を取得し、`node scripts/social-post.mjs --threads` を実行する。公開済み記事の完成した文が、古い順に出る。
2. Buffer のチャンネル一覧から、サービスが Threads で名前が `aitoolslabo` のものを1つ特定する。見つからない、または2つ以上あるときは、何も予約せずに報告して終わる。
3. そのチャンネルの予約済みと送信済みの投稿を読み、本文に含まれる記事URL（`/posts/<slug>/`）を集める。プロジェクトメモリ `sns-automation.md` の予約済みの記録も合わせ、どちらかにある記事は飛ばす。送信に失敗した投稿は、再予約せずに報告する。
4. 残りを古い順に、1日1本、19:07（日本時間）で予約する。予約済みの最後の日の翌日から埋め、この時刻を過ぎている日は翌日にする。
5. 予約中の合計は9本まで（無料プランの上限10件に1件の余裕を残す）。上限のエラーが出たらそこで止める。
6. 本文は出力の `text` をそのまま使い、書き換えない。トピックの欄があれば `topic` を入れる。
7. 予約した記事のslugと日時を `sns-automation.md` に記録し、もう一度Bufferを読んで、件数と投稿先が合っているか確かめる。

止めるときは、Buffer で `@aitoolslabo` の予約を消し、定期実行を止める。

## X：有効にするとき

GitHub の Settings → Secrets and variables → Actions に登録します。キーはチャットやファイルに書かないこと。

| 種類 | 名前 | 内容 |
| --- | --- | --- |
| Secret | `X_API_KEY` / `X_API_SECRET` | X のAPIキー |
| Secret | `X_ACCESS_TOKEN` / `X_ACCESS_TOKEN_SECRET` | 投稿するXアカウントのトークン（Read and write） |
| Variable | `SOCIAL_X_ENABLED` | `true` で投稿を開始、`false` で停止 |

- X API は従量課金。URL入りの投稿は1件0.20ドル、URLなしは0.015ドル（2026-12-25 確認、[公式料金](https://docs.x.com/x-api/getting-started/pricing)）。
- APIで自動投稿するアカウントは、「自動」ラベルを付け、人が管理するアカウントと結び付ける必要がある（[公式ガイドライン](https://docs.x.com/developer-guidelines)）。
- 投稿済みの記録は Issue「SNS投稿の記録（自動）」に残る。編集や削除をしない。`status` が `posting` のまま残った記事は投稿できたか不明なもので、自動では再投稿しない。
