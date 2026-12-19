import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** 公開記事を新しい順で取得（本番ビルドでは draft を除外、開発時は表示） */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export const postUrl = (post: Post) => `/posts/${post.id}/`;

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' }).format(date);
}

/** タグ名をURL用に変換（日本語タグもそのまま使えるようエンコードはAstroに任せる） */
export const tagSlug = (tag: string) => tag.trim().toLowerCase().replace(/\s+/g, '-');

/** 同じカテゴリ・タグの記事を関連記事として返す */
export function relatedPosts(current: Post, all: Post[], limit = 3): Post[] {
  return all
    .filter((p) => p.id !== current.id)
    .map((p) => ({
      p,
      score: (p.data.category === current.data.category ? 2 : 0) + p.data.tags.filter((t) => current.data.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}
