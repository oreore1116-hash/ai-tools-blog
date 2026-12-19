// Markdown 内の [テキスト](aff:ツールID) を affiliates.json のURLに置き換える remark プラグイン。
// 記事側はIDだけ書けばよく、ASPの切り替え・リンク差し替えは affiliates.json の1か所で完結します。
import { loadAffiliates, resolveAffiliate } from './affiliates.mjs';

/** @param {any} node @param {(n:any)=>void} fn */
function walk(node, fn) {
  fn(node);
  if (node.children) for (const c of node.children) walk(c, fn);
}

export function remarkAffiliateLinks() {
  return (tree, file) => {
    const affiliates = loadAffiliates();
    walk(tree, (node) => {
      if (node.type !== 'link' || typeof node.url !== 'string' || !node.url.startsWith('aff:')) return;
      const id = node.url.slice(4);
      const aff = affiliates.get(id);
      if (!aff) {
        throw new Error(`[affiliate] 未登録のツールID "${id}" が ${file.path ?? '記事'} で使われています。src/data/affiliates.json に追加してください。`);
      }
      const { href, rel } = resolveAffiliate(aff);
      node.url = href;
      node.data = node.data ?? {};
      node.data.hProperties = { ...(node.data.hProperties ?? {}), rel, target: '_blank', 'data-aff': id };
    });
  };
}
