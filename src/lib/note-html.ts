import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * `public/notes/<slug>/index.html` 을 공통 틀에 끼울 수 있게 조각으로 나눈다.
 *
 * 글마다 머리(`.topbar`)·꼬리(`.foot`)만 새 틀로 바꾸고 나머지는 원문 그대로 쓴다.
 * 약속한 표지가 하나라도 없으면 null 을 돌려주고, 그 글은 원래 파일 그대로 배포된다.
 */
export type NoteHtml = {
  /** <head> 안쪽 전체. 메타 태그와 글 전용 스타일. */
  head: string;
  /** <h1> 안쪽. */
  title: string;
  /** 제목 아래 도입 문단. */
  lede: string;
  /** 요약 상자부터 본문 직전까지. */
  summary: string;
  /** `.prose` 부터 댓글 직전까지. */
  body: string;
  /** 댓글(giscus) 영역. */
  talk: string;
  /** 꼬리 뒤에 오는 위젯 스크립트. */
  scripts: string;
  outline: OutlineItem[];
};

/** 마크다운 글은 text, 독립 HTML 글은 html(태그만 뺀 제목)을 쓴다. */
export type OutlineItem = { id: string; num?: string; text?: string; html?: string };

/** from 뒤에서 to 앞까지. 표지가 없으면 undefined. */
function between(html: string, from: string, to: string, start = 0): string | undefined {
  const a = html.indexOf(from, start);
  if (a < 0) return undefined;
  const b = html.indexOf(to, a + from.length);
  return b < 0 ? undefined : html.slice(a + from.length, b);
}

/** 태그만 뺀다. `&ldquo;` 같은 기호 코드는 남으므로 HTML 로 출력해야 한다. */
const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function splitNote(html: string): NoteHtml | null {
  const head = between(html, '<head>', '</head>');
  const article = between(html, '<article class="page">', '</main>');
  const scripts = between(html, '</footer>', '</body>', html.indexOf('<footer class="foot">'));
  if (!head || !article || scripts === undefined) return null;

  const header = between(article, '<header>', '</header>');
  const proseAt = article.indexOf('<div class="prose">');
  const talkAt = article.indexOf('<section class="talk"');
  if (!header || proseAt < 0 || talkAt < proseAt) return null;

  const title = between(header, '<h1>', '</h1>');
  if (!title) return null;

  const body = article.slice(proseAt, talkAt);
  const outline = [...body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, inner]) => {
    const num = inner.match(/<span class="num">([\s\S]*?)<\/span>/);
    return { id, num: num?.[1].trim(), html: stripTags(num ? inner.replace(num[0], '') : inner) };
  });

  return {
    head,
    title,
    lede: between(header, '<p class="lede">', '</p>') ?? '',
    summary: article.slice(article.indexOf('</header>') + '</header>'.length, proseAt),
    body,
    talk: article.slice(talkAt, article.lastIndexOf('</article>')),
    scripts,
    outline,
  };
}

export function readNote(slug: string): NoteHtml | null {
  const file = resolve('public/notes', slug, 'index.html');
  return existsSync(file) ? splitNote(readFileSync(file, 'utf8')) : null;
}
