import { rename, rm } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { notes } from '../data/notes';
import { readNote } from '../lib/note-html';

/**
 * 독립 HTML 글에 공통 틀(메뉴·목차·시리즈 안내)을 입힌다.
 *
 * Astro 는 `public/` 에 있는 파일을 같은 주소의 페이지보다 먼저 쓴다. 그래서 틀을 입힌
 * 페이지는 `/notes/<slug>/shell/` 에 만들고, 빌드가 끝나면 원래 자리로 옮긴다.
 * 원본 파일은 건드리지 않으므로 글을 올리는 방법은 예전과 같다.
 */
export const shelledSlugs = notes
  .map((note) => note.url.replace(/^\/notes\/|\/$/g, ''))
  .filter((slug) => readNote(slug));

export default function notesShell(): AstroIntegration {
  return {
    name: 'notes-shell',
    hooks: {
      // 개발 서버에서도 배포 주소 그대로 틀을 입힌 화면을 본다.
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, _res, next) => {
          const slug = req.url?.match(/^\/notes\/([^/?]+)\/(?:\?|$)/)?.[1];
          if (slug && shelledSlugs.includes(slug)) {
            req.url = req.url!.replace(`/notes/${slug}/`, `/notes/${slug}/shell/`);
          }
          next();
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        for (const slug of shelledSlugs) {
          const shell = new URL(`notes/${slug}/shell/`, dir);
          await rename(new URL('index.html', shell), new URL(`notes/${slug}/index.html`, dir));
          await rm(shell, { recursive: true });
        }
        const bare = notes.length - shelledSlugs.length;
        logger.info(`${shelledSlugs.length}개 글에 공통 틀을 입혔습니다.`);
        if (bare > 0) {
          logger.warn(`${bare}개 글은 표지를 찾지 못해 원본 그대로 배포합니다. (src/lib/note-html.ts)`);
        }
      },
    },
  };
}
