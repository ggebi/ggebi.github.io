/**
 * 주제. 태그 가운데 하나를 대표로 삼아 글을 크게 묶고, 색을 정한다.
 *
 * 색 값은 src/styles/tokens.css 의 `[data-topic='<key>']` 에 있다.
 * 글의 태그 중 여기 적힌 `tag` 가 가장 먼저 나오는 것이 그 글의 주제다.
 * 맞는 태그가 하나도 없으면 `기타` 가 된다.
 */
export type Topic = {
  key: 'ai' | 'network' | 'backend' | 'blog' | 'etc';
  label: string;
  /** 주제를 눌렀을 때 열 태그. */
  tag?: string;
};

export const topics: Topic[] = [
  { key: 'ai', label: 'AI', tag: 'ai' },
  { key: 'network', label: '네트워크', tag: 'network' },
  { key: 'backend', label: '백엔드', tag: 'backend' },
  { key: 'blog', label: '블로그', tag: 'astro' },
];

const etc: Topic = { key: 'etc', label: '기타' };

export function topicOf(tags: string[] = []): Topic {
  for (const tag of tags) {
    const topic = topics.find((t) => t.tag === tag);
    if (topic) return topic;
  }
  return etc;
}
