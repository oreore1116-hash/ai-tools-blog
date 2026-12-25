/**
 * 公開済みの記事を X と Threads に紹介する。詳しくは docs/SOCIAL.md。
 *
 *   node scripts/social-post.mjs --check     紹介文の文字数などを検査（CIで実行）
 *   node scripts/social-post.mjs --dry-run   次に投稿する内容を表示するだけ
 *   node scripts/social-post.mjs             有効なSNSに、未投稿の記事を1本ずつ投稿
 *
 * 投稿済みの記録は GitHub の Issue「SNS投稿の記録（自動）」に残す。
 */
import { createHmac, randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const X_LIMIT = 280;
const THREADS_LIMIT = 500;
const X_URL_WEIGHT = 23; // X ではURLの長さは常に23として数える
const AD_NOTE = '※記事内に広告を含みます';
const LOG_TITLE = 'SNS投稿の記録（自動）';

/** X の文字数。半角は1、日本語や絵文字は2。URLは含めないこと。 */
export function xWeight(text) {
  let n = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0);
    const light =
      c <= 0x10ff || (c >= 0x2000 && c <= 0x200d) || (c >= 0x2010 && c <= 0x201f) || (c >= 0x2032 && c <= 0x2037);
    n += light ? 1 : 2;
  }
  return n;
}

const siteUrl = () => {
  const m = readFileSync('astro.config.mjs', 'utf8').match(/https:\/\/[^'"`\s]+/g)?.find((u) => u.includes('workers.dev'));
  const url = process.env.SITE_URL || m;
  if (!url) throw new Error('サイトのURLが astro.config.mjs から読み取れません');
  return url.replace(/\/$/, '');
};

function readPost(slug) {
  const path = `src/content/posts/${slug}.md`;
  if (!existsSync(path)) return null;
  const fm = readFileSync(path, 'utf8').split(/^---\s*$/m)[1] ?? '';
  const get = (key) => fm.match(new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm'))?.[1];
  return {
    pubDate: (get('pubDate') ?? '').replace(/['"]/g, '').slice(0, 10),
    draft: get('draft') === 'true',
    sponsored: get('sponsored') !== 'false',
  };
}

export function compose(entry, post, url) {
  const note = post.sponsored ? `\n\n${AD_NOTE}` : '';
  return {
    x: `${entry.x}${note}\n${url}`,
    xLength: xWeight(`${entry.x}${note}\n`) + X_URL_WEIGHT,
    threads: `${entry.threads}${note}`,
  };
}

function loadEntries() {
  const entries = JSON.parse(readFileSync('src/data/social-posts.json', 'utf8'));
  const errors = [];
  const seen = new Set();
  const items = [];
  for (const e of entries) {
    const post = readPost(e.slug);
    if (!post) {
      errors.push(`${e.slug}: 記事がありません`);
      continue;
    }
    if (seen.has(e.slug)) errors.push(`${e.slug}: 紹介文が重複しています`);
    seen.add(e.slug);
    if (!e.x?.trim() || !e.threads?.trim()) {
      errors.push(`${e.slug}: x と threads の両方が必要です`);
      continue;
    }
    const url = `${siteUrl()}/posts/${e.slug}/`;
    const texts = compose(e, post, url);
    if (/https?:\/\//.test(e.x + e.threads)) errors.push(`${e.slug}: URLは自動で付くので書かないでください`);
    if (texts.xLength > X_LIMIT) errors.push(`${e.slug}: X が長すぎます（${texts.xLength}/${X_LIMIT}）`);
    // Threads は絵文字をバイト数で数えるため、多めに見積もる
    const threadsLength = [...texts.threads].reduce((n, c) => n + (c.codePointAt(0) > 0xffff ? 4 : 1), 0);
    if (threadsLength > THREADS_LIMIT) errors.push(`${e.slug}: Threads が長すぎます（${threadsLength}/${THREADS_LIMIT}）`);
    if (e.topic && (/[.&]/.test(e.topic) || [...e.topic].length > 50)) errors.push(`${e.slug}: topic に使えない文字があるか、長すぎます`);
    items.push({ ...e, post, url, texts });
  }
  return { items, errors };
}

/** HTTPの応答が返ったうえで失敗したもの（＝投稿されていないと判断できる）。 */
class RejectedError extends Error {}

async function call(label, url, init) {
  const res = await fetch(url, init);
  const body = await res.text();
  if (!res.ok) {
    const Err = res.status < 500 ? RejectedError : Error;
    throw new Err(`${label}: HTTP ${res.status} ${body.slice(0, 500)}`);
  }
  return body ? JSON.parse(body) : {};
}

// ---- 投稿の記録（GitHub Issue） ----

async function github(path, method = 'GET', body) {
  return call(`GitHub ${method} ${path}`, `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'content-type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
}

async function openLog() {
  // 公開リポジトリなので、このワークフロー自身が作ったIssueだけを信用する
  const issues = await github('/issues?creator=github-actions%5Bbot%5D&state=all&sort=created&direction=asc&per_page=100');
  const issue = issues.find((i) => i.title === LOG_TITLE && !i.pull_request);
  if (issue) {
    const json = issue.body?.match(/```json\n([\s\S]*?)\n```/)?.[1];
    if (!json) throw new Error(`Issue #${issue.number} の記録が読めません。二重投稿を防ぐため中止します`);
    return { number: issue.number, data: JSON.parse(json) };
  }
  const data = { threads: {}, x: {} };
  const created = await github('/issues', 'POST', { title: LOG_TITLE, body: logBody(data) });
  return { number: created.number, data };
}

const logBody = (data) =>
  `自動投稿が、どの記事を投稿したかを記録しています。二重投稿を防ぐために使うので、編集や削除はしないでください。\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\`\n`;

const saveLog = (log) => github(`/issues/${log.number}`, 'PATCH', { body: logBody(log.data) });

// ---- X ----

const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** OAuth 1.0a の署名。本文がJSONのときは oauth_* だけが署名の対象になる。 */
export function oauthHeader(method, url, keys, nonce = randomBytes(16).toString('hex'), timestamp = Math.floor(Date.now() / 1000)) {
  const params = {
    oauth_consumer_key: keys.apiKey,
    oauth_nonce: nonce,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(timestamp),
    oauth_token: keys.accessToken,
    oauth_version: '1.0',
  };
  const query = Object.keys(params).sort().map((k) => `${enc(k)}=${enc(params[k])}`).join('&');
  const base = [method, enc(url), enc(query)].join('&');
  params.oauth_signature = createHmac('sha1', `${enc(keys.apiSecret)}&${enc(keys.accessSecret)}`).update(base).digest('base64');
  return `OAuth ${Object.keys(params).sort().map((k) => `${enc(k)}="${enc(params[k])}"`).join(', ')}`;
}

function requireEnv(...names) {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) throw new RejectedError(`GitHub の Secrets が未設定です: ${missing.join(', ')}`);
  return names.map((n) => process.env[n]);
}

async function postToX(item) {
  const [apiKey, apiSecret, accessToken, accessSecret] = requireEnv(
    'X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_TOKEN_SECRET',
  );
  const url = 'https://api.x.com/2/tweets';
  const res = await call('X 投稿', url, {
    method: 'POST',
    headers: {
      authorization: oauthHeader('POST', url, { apiKey, apiSecret, accessToken, accessSecret }),
      'content-type': 'application/json',
    },
    body: JSON.stringify({ text: item.texts.x }),
  });
  return res.data.id;
}

// ---- Threads ----

const THREADS = 'https://graph.threads.com';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** トークンは60日で切れるので毎回延長し、実際の期限を確かめて、近ければ警告する。 */
async function keepThreadsTokenAlive(token) {
  const t = encodeURIComponent(token);
  try {
    await call('Threads 延長', `${THREADS}/refresh_access_token?grant_type=th_refresh_token&access_token=${t}`);
  } catch (e) {
    console.log(`トークンの延長はできませんでした（発行から24時間以内なら正常です）: ${e.message}`);
  }
  try {
    const { data } = await call('Threads 期限確認', `${THREADS}/v1.0/debug_token?access_token=${t}&input_token=${t}`);
    const days = Math.floor((data.expires_at * 1000 - Date.now()) / 86400000);
    console.log(`Threads のトークンの残り: ${days}日`);
    if (days < 14) console.log(`::warning::Threads のトークンがあと${days}日で切れます。docs/SOCIAL.md の手順で更新してください`);
  } catch (e) {
    console.log(`::warning::Threads のトークンの期限を確認できませんでした: ${e.message}`);
  }
}

async function postToThreads(item) {
  const [token] = requireEnv('THREADS_ACCESS_TOKEN');
  const api = (path, params) =>
    call(`Threads ${path}`, `${THREADS}/v1.0/${path}`, {
      method: 'POST',
      body: new URLSearchParams({ ...params, access_token: token }),
    });
  const me = await call('Threads アカウント確認', `${THREADS}/v1.0/me?fields=id&access_token=${encodeURIComponent(token)}`);
  const container = await api(`${me.id}/threads`, {
    media_type: 'TEXT',
    text: item.texts.threads,
    link_attachment: item.url,
    ...(item.topic && { topic_tag: item.topic }),
  });
  await sleep(30_000); // 公式の推奨。下書きの処理が終わるのを待つ
  const published = await api(`${me.id}/threads_publish`, { creation_id: container.id });
  return published.id;
}

// ---- 実行 ----

const NETWORKS = {
  threads: { label: 'Threads', enabled: process.env.SOCIAL_THREADS_ENABLED === 'true', post: postToThreads },
  x: { label: 'X', enabled: process.env.SOCIAL_X_ENABLED === 'true', post: postToX },
};

async function run(dryRun) {
  const { items, errors } = loadEntries();
  if (errors.length) throw new Error(errors.join('\n'));
  const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10); // 日本時間
  const ready = items
    .filter((i) => !i.post.draft && i.post.pubDate && i.post.pubDate <= today)
    .sort((a, b) => a.post.pubDate.localeCompare(b.post.pubDate));

  if (!dryRun && !Object.values(NETWORKS).some((n) => n.enabled)) {
    console.log('どちらのSNSも有効になっていないので、何もしませんでした。');
    return;
  }
  const log = process.env.GITHUB_TOKEN && !dryRun ? await openLog() : null;
  if (!dryRun && !log) throw new Error('GITHUB_TOKEN がないため投稿の記録ができません');

  if (!dryRun && NETWORKS.threads.enabled && process.env.THREADS_ACCESS_TOKEN) {
    await keepThreadsTokenAlive(process.env.THREADS_ACCESS_TOKEN);
  }

  let failed = false;
  for (const [key, net] of Object.entries(NETWORKS)) {
    if (!dryRun && !net.enabled) continue;
    const done = log?.data[key] ?? {};
    const item = ready.find((i) => !done[i.slug]);
    if (!item) {
      console.log(`${net.label}: 未投稿の記事はありません`);
      continue;
    }
    if (dryRun) {
      console.log(`\n--- ${net.label}: ${item.slug} ---\n${item.texts[key]}${key === 'threads' ? `\n[リンク] ${item.url}` : ''}`);
      continue;
    }
    try {
      const page = await fetch(item.url);
      if (!page.ok) throw new RejectedError(`記事がまだ公開されていません（HTTP ${page.status}）: ${item.url}`);
      // 先に「投稿中」と記録する。結果がわからないまま落ちても、次回に二重投稿しないため
      log.data[key] = { ...done, [item.slug]: { status: 'posting', at: new Date().toISOString() } };
      await saveLog(log);
      const id = await net.post(item);
      log.data[key][item.slug] = { status: 'posted', id, at: new Date().toISOString() };
      await saveLog(log);
      console.log(`${net.label}: ${item.slug} を投稿しました（ID ${id}）`);
    } catch (e) {
      failed = true;
      console.log(`::error::${net.label}: ${e.message.replaceAll('\n', ' ')}`);
      if (e instanceof RejectedError && log.data[key]?.[item.slug]?.status === 'posting') {
        delete log.data[key][item.slug];
        await saveLog(log);
      }
    }
  }
  if (failed) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--check')) {
    const { items, errors } = loadEntries();
    if (errors.length) {
      console.error(errors.join('\n'));
      process.exit(1);
    }
    console.log(`SNS紹介文 ${items.length}件: 問題ありません`);
  } else {
    await run(process.argv.includes('--dry-run'));
  }
}
