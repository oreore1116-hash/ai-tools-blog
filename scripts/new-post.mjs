#!/usr/bin/env node
// 記事の雛形を作成します。
// 使い方: npm run new -- <slug> [category]
// 例:     npm run new -- notion-ai-review productivity
import { existsSync, writeFileSync } from 'node:fs';

const [slug, category = 'guide'] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('slug は半角英小文字・数字・ハイフンで指定してください。例: npm run new -- notion-ai-review productivity');
  process.exit(1);
}
const path = `src/content/posts/${slug}.md`;
if (existsSync(path)) {
  console.error(`${path} は既に存在します。`);
  process.exit(1);
}
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());

writeFileSync(
  path,
  `---
title: 記事タイトル（32文字前後・メインキーワードを前半に）
description: 検索結果に表示される説明文。読者の悩みと記事で得られることを80〜120文字でまとめます。ここは50文字以上必要です。
pubDate: ${today}
category: ${category}
tags: []
tools: []
sponsored: true
faq: []
sources: []
factCheckedAt: ${today}
generatedBy: human
draft: true
---

導入文（読者の悩み → この記事でわかること）

## 結論

## 見出し1

## まとめ
`,
);
console.log(`作成しました: ${path}`);
