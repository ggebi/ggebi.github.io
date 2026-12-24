import { getCollection } from 'astro:content';
import { notes } from '../data/notes';
import { topicOf, type Topic } from '../data/topics';
import { postUrl, readingTime } from './format';

export type Post = {
  /** 표지 그림 파일 이름(src/covers/<slug>.svg)이자 화면 전환 이름. */
  slug: string;
  url: string;
  title: string;
  /** 제목에서 떼어 낸 부제. (`제목 — 부제`) */
  subtitle?: string;
  description: string;
  pubDate: Date;
  tags: string[];
  lang: 'ko' | 'en';
  minutes?: number;
  series?: { name: string; part: number };
  topic: Topic;
};

const slugOf = (url: string) => url.replace(/^\/(notes\/)?|\/$/g, '').replace(/\//g, '-');

/** `제목 — 부제` 를 나눈다. 연재 글은 앞쪽이 연재 이름이라 뒤쪽이 진짜 제목이다. */
function splitTitle(title: string, series?: Post['series']) {
  const [head, ...rest] = title.split(' — ');
  const tail = rest.join(' — ') || undefined;
  if (series && tail && head.startsWith(series.name)) return { title: tail };
  return { title: head, subtitle: tail };
}

/**
 * 마크다운 글과 독립 HTML 글(src/data/notes.ts)을 최신순 한 목록으로 합친다.
 * 초안(draft: true)은 로컬 `npm run dev` 에서만 보인다.
 */
export async function allPosts(): Promise<Post[]> {
  const entries = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);

  return [
    // sort 는 안정 정렬이라 날짜가 같으면 이 배열 순서(독립 글이 위)가 그대로 남는다.
    ...notes.map((note) => ({
      slug: slugOf(note.url),
      url: note.url,
      ...splitTitle(note.title, note.series),
      description: note.description,
      pubDate: note.pubDate,
      tags: note.tags ?? [],
      lang: note.lang,
      minutes: note.minutes,
      series: note.series,
      topic: topicOf(note.tags),
    })),
    ...entries.map((entry) => ({
      slug: slugOf(postUrl(entry.id)),
      url: postUrl(entry.id),
      ...splitTitle(entry.data.title),
      description: entry.data.description,
      pubDate: entry.data.pubDate,
      tags: entry.data.tags,
      lang: entry.data.lang,
      minutes: readingTime(entry.body),
      topic: topicOf(entry.data.tags),
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}

/** 같은 연재의 글을 1편부터. 연재가 아니면 빈 배열. */
export function seriesOf(post: Post, posts: Post[]): Post[] {
  if (!post.series) return [];
  return posts
    .filter((p) => p.series?.name === post.series!.name)
    .sort((a, b) => a.series!.part - b.series!.part);
}

/** 이어서 읽을 글. 같은 주제를 먼저, 모자라면 최신 글로 채운다. 같은 연재는 따로 보여 주므로 뺀다. */
export function morePosts(post: Post, posts: Post[], count = 3): Post[] {
  const others = posts.filter(
    (p) => p.url !== post.url && !(post.series && p.series?.name === post.series.name),
  );
  const same = others.filter((p) => p.topic.key === post.topic.key);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, count);
}

/** 태그별 글 목록. 글이 많은 태그가 앞에 온다. */
export function postsByTag(posts: Post[]): [tag: string, posts: Post[]][] {
  const byTag = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.tags) byTag.set(tag, [...(byTag.get(tag) ?? []), post]);
  }
  return [...byTag].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}
