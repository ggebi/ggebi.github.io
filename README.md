# ggebi.github.io

[ggebi](https://github.com/ggebi) 의 기술 블로그. Astro 로 만든 정적 사이트를 GitHub Pages 에
GitHub Actions 로 배포한다.

- 주소: <https://ggebi.github.io>
- 피드: <https://ggebi.github.io/rss.xml>

## 스택

| 구성 | 선택 | 이유 |
| --- | --- | --- |
| 프레임워크 | [Astro](https://astro.build) | 기본 출력이 HTML/CSS 이고 클라이언트 JS 가 0 에 가깝다 |
| 콘텐츠 | Content Collections (`glob` loader) | 마크다운 frontmatter 를 Zod 스키마로 검증한다 |
| 코드 하이라이트 | Shiki (light/dark 두 테마) | 빌드 시점에 인라인 스타일로 굽는다 |
| 글꼴 | [Pretendard](https://github.com/orioncactus/pretendard) (dynamic subset) | 화면에 나온 글자가 든 조각만 내려받는다 |
| 배포 | GitHub Actions → GitHub Pages | `main` 에 푸시하면 자동 배포 |

## 구조

```
.
├── .github/workflows/deploy.yml   # 빌드 + Pages 배포
├── public/
│   ├── favicon.svg
│   ├── notes/                      # 독립 HTML 글 (예: notes/tail-latency/index.html → /notes/tail-latency/)
│   ├── og-default.png             # 공유 카드 기본 이미지 (1200×630)
│   └── robots.txt
├── src/
│   ├── consts.ts                  # 사이트 이름·설명·OG 기본값
│   ├── content.config.ts          # 블로그 컬렉션 스키마
│   ├── content/blog/              # 글 (마크다운)
│   ├── data/
│   │   ├── notes.ts               # 독립 HTML 글의 메타데이터 (제목·요약·날짜·URL·태그·연재)
│   │   └── topics.ts              # 주제 (글의 색과 태그 묶음)
│   ├── covers/                    # 글마다 하나씩 두는 표지 그림 (SVG)
│   ├── components/                # 헤더·푸터·표지·글 카드·목차·연재 안내
│   ├── layouts/BaseLayout.astro   # <head> 메타 태그, 헤더, 푸터, 테마 토글
│   ├── lib/
│   │   ├── posts.ts               # 두 종류의 글을 한 목록으로 합친다
│   │   ├── note-html.ts           # 독립 HTML 글을 조각으로 나눈다
│   │   └── format.ts              # 날짜·URL·읽는 시간 유틸
│   ├── integrations/notes-shell.ts  # 독립 HTML 글에 공통 틀을 입힌다
│   ├── pages/
│   │   ├── index.astro            # 글 목록
│   │   ├── [...slug].astro        # 마크다운 글 본문
│   │   ├── notes/[slug]/shell.astro  # 독립 HTML 글에 입히는 공통 틀
│   │   ├── tags/index.astro       # 태그 목록
│   │   ├── tags/[tag].astro       # 태그별 글
│   │   ├── rss.xml.js             # RSS 피드
│   │   └── 404.astro
│   └── styles/
│       ├── tokens.css             # 색·글꼴·폭. 라이트/다크와 주제 색
│       ├── site.css               # 모든 화면 공통
│       ├── markdown.css           # 마크다운 글 본문
│       ├── note.css               # 독립 HTML 글의 그림과 위젯
│       └── covers.css             # 표지 그림의 색과 움직임
├── templates/post.md              # 새 글 템플릿
└── astro.config.mjs               # site, sitemap, Shiki 테마
```

## 로컬 실행

Node 24 이상이 필요하다.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과를 로컬에서 확인
```

## 글 쓰기

1. `templates/post.md` 를 `src/content/blog/` 아래로 복사한다.
2. frontmatter 를 채운다.

```yaml
---
title: 글 제목
description: 한 줄 요약
pubDate: 2026-01-01
tags: [astro, github-pages]
draft: false
lang: ko
---
```

3. 파일 경로가 곧 URL 이 된다. `src/content/blog/hello.md` → `/hello/`
4. `draft: true` 인 글은 `npm run dev` 에서만 보이고 배포 결과에는 들어가지 않는다.

### 독립 HTML 글

위젯처럼 마크다운으로 옮기기 어려운 페이지는 마크다운을 거치지 않고 `public/` 아래에 직접 둔다.
메인 목록에는 `src/data/notes.ts` 에 적은 메타데이터로 같은 카드가 올라간다. 날짜 최신순으로
마크다운 글과 한 목록에 섞이고, 날짜가 같으면 독립 글이 위에 온다.

1. `public/notes/<slug>/index.html` 을 만든다. → URL 은 `/notes/<slug>/`
2. `src/data/notes.ts` 의 `notes` 배열에 `url`·`title`·`description`·`pubDate`·`tags`·`lang` 을 더한다.
   읽는 시간은 `minutes`, 연재 글은 `series: { name, part }` 로 적는다. 둘 다 없어도 된다.
3. 태그 페이지·RSS·사이트맵에는 자동으로 들어간다.

메뉴·표지·목차·연재 안내는 빌드할 때 입힌다. 원본 HTML 은 고치지 않는다.

- 원본에 `<article class="page">`, `<header>` 안의 `<h1>`, `<div class="prose">`,
  `<section class="talk">`, `<footer class="foot">` 가 있어야 한다. 하나라도 없으면 그 글은 원본
  그대로 배포되고 빌드 로그에 경고가 남는다.
- 목차는 본문의 `<h2 id="…">` 로 만든다. `<span class="num">` 은 번호로 쓴다.
- 원본의 `<style>` 은 낮은 계층(`@layer note`)에 들어간다. 같은 것을 `src/styles/` 에서도 정하면
  사이트 쪽이 이긴다. 색은 `var(--accent)` 처럼 변수로 쓰면 주제 색과 다크 테마를 그대로 따른다.

### 표지

`src/covers/<slug>.svg` 를 넣으면 목록 카드와 글 머리에 나온다. 없으면 `_default.svg` 를 쓴다.
마크다운 글의 `<slug>` 는 URL 에서 `/` 를 `-` 로 바꾼 값이다. (`/2026/hello/` → `2026-hello.svg`)

### 주제

글의 태그 가운데 `src/data/topics.ts` 에 적힌 것이 그 글의 주제가 되고, 주제마다 색이 다르다.
맞는 태그가 없으면 `기타` 로 묶인다. 색은 `src/styles/tokens.css` 의 `[data-topic]` 에 있다.

## 공유 카드(OG)

`BaseLayout.astro` 가 모든 페이지에 다음을 넣는다.

- `og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:site_name`, `og:locale`
- 글 페이지에는 `article:published_time`, `article:modified_time`, `article:tag`
- `twitter:card=summary_large_image` 와 `twitter:image`
- JSON-LD (`BlogPosting` / `WebSite`)

이미지는 `site` 를 기준으로 절대 URL 이 된다. 기본값은 `public/og-default.png` 이고,
글마다 다른 이미지를 쓰려면 frontmatter 에 `ogImage: /og/my-post.png` 를 넣는다.
X 와 LinkedIn 크롤러는 PNG/JPG 를 가장 안정적으로 읽는다. 크기는 1200×630.

## 배포

`main` 에 푸시하면 `.github/workflows/deploy.yml` 이 빌드해서 Pages 로 올린다.
최초 1회만 저장소 설정에서 **Settings → Pages → Build and deployment → Source: GitHub Actions**
를 선택하면 된다. 배포 후 <https://ggebi.github.io> 에서 확인한다.

## 라이선스

글과 이미지의 저작권은 작성자에게 있다. 코드 스니펫은 자유롭게 참고해도 된다.
