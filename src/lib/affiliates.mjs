// アフィリエイトリンク解決ロジック（Markdownのremarkプラグインと Astro コンポーネントで共用）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DATA_PATH = fileURLToPath(new URL('../data/affiliates.json', import.meta.url));

/** @returns {Map<string, any>} */
export function loadAffiliates() {
  const list = JSON.parse(readFileSync(DATA_PATH, 'utf8'));
  return new Map(list.map((a) => [a.id, a]));
}

/**
 * id からリンク情報を返す。提携が有効なら広告URL、そうでなければ公式URL。
 * @param {any} aff
 */
export function resolveAffiliate(aff) {
  const isAd = Boolean(aff.active && aff.affiliateUrl);
  return {
    href: isAd ? aff.affiliateUrl : aff.officialUrl,
    isAd,
    // 広告リンクは rel="sponsored"（Google推奨）、通常の外部リンクは noopener のみ
    rel: isAd ? 'sponsored nofollow noopener' : 'noopener',
    pixel: isAd ? aff.impressionPixel || '' : '',
  };
}
