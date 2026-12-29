# SNS自動投稿（X・Threads）

公開済みの記事を、毎日 19:07（日本時間）に古い順で1本ずつ紹介します。GitHub Actions（`.github/workflows/social-post.yml`）が動かします。GitHub側の混雑で数分から数十分遅れることがあります。

## 紹介文

`src/data/social-posts.json` に記事ごとに1件書きます。

| キー | 内容 |
| --- | --- |
| `slug` | 記事のslug |
| `x` | Xの本文。日本語で110文字くらいまで |
| `threads` | Threadsの本文。450文字くらいまで |
| `topic` | Threadsのトピック（1つ、任意） |

- URLと「※記事内に広告を含みます」は自動で付くので書かない。
- 記事に書いてあることだけを書く。`docs/ARTICLE_GUIDE.md` の「守るべきルール」はSNSでも同じ（体験談の捏造、「最安」「No.1」などの禁止）。
- 記事ごとに違う文にする。Xは似た投稿の繰り返しを禁止している。
- 検査は `node scripts/social-post.mjs --check`、内容の確認は `--dry-run`。

## 有効にする

GitHub の Settings → Secrets and variables → Actions に登録します。キーはチャットやファイルに書かないこと。

| 種類 | 名前 | 内容 |
| --- | --- | --- |
| Secret | `THREADS_ACCESS_TOKEN` | Threads の長期トークン（`threads_basic` と `threads_content_publish`） |
| Secret | `X_API_KEY` / `X_API_SECRET` | X のAPIキー |
| Secret | `X_ACCESS_TOKEN` / `X_ACCESS_TOKEN_SECRET` | 投稿するXアカウントのトークン（Read and write） |
| Variable | `SOCIAL_THREADS_ENABLED` | `true` で Threads への投稿を開始 |
| Variable | `SOCIAL_X_ENABLED` | `true` で X への投稿を開始 |

止めるときは Variable を `false` にします。

## 費用と決まり（2026-12-25 確認）

- Threads API は自分のアカウントへの投稿ならアプリ審査が不要。
- X API は従量課金。URL入りの投稿は1件0.20ドル、URLなしは0.015ドル（[公式料金](https://docs.x.com/x-api/getting-started/pricing)）。
- X のAPIで自動投稿するアカウントは、「自動」ラベルを付け、人が管理するアカウントと結び付ける必要がある（[公式ガイドライン](https://docs.x.com/developer-guidelines)）。

## 記録とトラブル

- 投稿済みの記録は Issue「SNS投稿の記録（自動）」に残る。編集や削除をしない。
- `status` が `posting` のまま残った記事は、投稿できたか不明なもの。SNSの画面で確認し、自動では再投稿しない。
- Threads のトークンは60日で切れる。毎回の実行で延長し、残り日数をログに出す。残り14日を切ると警告が出るので、トークンを作り直して Secret を更新する。
