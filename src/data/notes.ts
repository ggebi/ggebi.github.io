/**
 * 마크다운 파이프라인을 거치지 않는 독립 HTML 글.
 *
 * 위젯처럼 손으로 만든 인터랙티브 페이지는 마크다운으로 옮기기 어려워서
 * `public/notes/<slug>/index.html` 에 그대로 두고, 메인 목록에는 여기 적은
 * 메타데이터로 카드를 올린다. (메타 태그를 긁어 오는 대신 손으로 적는다 —
 * 빌드가 HTML 구조에 기대지 않고, 요약 문구를 목록용으로 다듬을 수 있다.)
 *
 * 새 글을 추가할 때:
 *   1. `public/notes/<slug>/index.html` 을 넣는다. (URL 은 `/notes/<slug>/`)
 *   2. 아래 배열에 항목 하나를 더한다. 날짜는 frontmatter 와 같은 기준(UTC 날짜)으로 쓴다.
 *
 * 이 배열은 메인 목록과 태그 페이지(src/lib/posts.ts), RSS(src/pages/rss.xml.js),
 * 사이트맵(astro.config.mjs 의 customPages)이 함께 읽는다. 여기 한 항목만 더하면
 * 모두 따라 들어간다.
 *
 * 본문 HTML 은 그대로 두면 된다. 메뉴·목차·시리즈 안내 같은 공통 틀은 빌드할 때
 * src/pages/notes/[slug]/shell.astro 가 입힌다.
 */

export type StandaloneNote = {
  /** public/ 기준 경로. `/notes/<slug>/` 처럼 슬래시로 끝난다. */
  url: string;
  title: string;
  /** 목록 카드에 나오는 한 줄 요약. */
  description: string;
  /** 날짜만 쓴다. `new Date('2026-11-18')` 는 UTC 자정 — frontmatter 의 날짜와 같은 기준. */
  pubDate: Date;
  /** 태그 페이지와 RSS 의 categories 로 들어간다. 주제 색도 여기서 정해진다. (src/data/topics.ts) */
  tags?: string[];
  /** 글 머리에 적은 읽는 시간(분). 없으면 카드에서 생략된다. */
  minutes?: number;
  /** 연재 글이면 이름과 순서를 적는다. 이름이 같은 글끼리 묶인다. */
  series?: { name: string; part: number };
  lang: 'ko' | 'en';
};

export const notes: StandaloneNote[] = [
  {
    url: '/notes/tail-latency/',
    title: '평균 20ms의 함정 — P99 지연 시간과 Fan-out의 수학',
    description:
      '평균 응답 시간 20ms인 시스템이 왜 사용자에게는 느리게 느껴지는지, 하위 호출 N개를 병렬로 부를 때 지연 확률이 1−(1−p)^N으로 급증하는 이유, 그리고 실무에서 꼬리를 다루는 방법을 직접 만져보는 위젯과 함께 정리한 글.',
    pubDate: new Date('2026-11-18'),
    tags: ['backend', 'latency', 'performance'],
    minutes: 12,
    lang: 'ko',
  },
  {
    url: '/notes/home-mesh-topology/',
    title: '집 와이파이 뜯어고치기 1부 — 공유기를 하나 더 놓았더니 방마다 다시 잡아야 했다',
    description:
      '공유기를 하나 더 놓았더니 방을 옮길 때마다 와이파이를 다시 잡아야 했습니다. 이름만 같게 맞추면 될 줄 알았는데 로밍은 여전히 뚝뚝 끊기고, NAS와 크롬캐스트는 서로를 못 찾았어요. 원인은 새 공유기가 아니라 아파트 벽 포트가 단자함으로 가는 1:1 직통이라는 사실, 그리고 공유기 두 대가 집에 울타리를 두 개 만드는 이중 NAT였습니다.',
    pubDate: new Date('2026-11-23'),
    tags: ['network', 'home-network', 'nat'],
    minutes: 6,
    series: { name: '집 와이파이 뜯어고치기', part: 1 },
    lang: 'ko',
  },
  {
    url: '/notes/wifi-attenuation-tcp/',
    title: '집 와이파이 뜯어고치기 2부 — 벽 하나 넘었다고 속도가 반 토막 나는 이유',
    description:
      '유선 백홀을 깔았는데도 방문만 닫으면 왜 속도가 반 토막 날까요? 2.4·5·6GHz 파장의 벽 투과 감쇠와 계단식 속도 하락, 그리고 무선 손실을 도로 정체로 오해해 브레이크를 밟는 TCP 혼잡 제어 이야기를 그림 4장과 시뮬레이터로 정리한 글.',
    pubDate: new Date('2026-11-23'),
    tags: ['network', 'wifi', 'tcp', 'performance'],
    minutes: 6,
    series: { name: '집 와이파이 뜯어고치기', part: 2 },
    lang: 'ko',
  },
  {
    url: '/notes/ai-usage-evolution/',
    title: 'AI한테 일 시키는 법은 이렇게 달라졌다 — 프롬프트 한 줄에서 흐름도까지',
    description:
      'AI에게 일을 시키는 방식은 프롬프트, 컨텍스트, 바이브 코딩, 스펙, 에이전트, 하네스, 루프, 그래프까지 여덟 번 바뀌었습니다. 어디서 막혀서 다음 걸 배웠는지, 그림 다섯 장과 단계별로 눌러보는 카드로 정리했어요.',
    pubDate: new Date('2026-11-28'),
    tags: ['ai', 'workflow', 'agent'],
    minutes: 6,
    lang: 'ko',
  },
  {
    url: '/notes/miniapp-context/',
    title: '피클 쓰면서 느낀 한계, 미니앱 하나로 해결했다',
    description:
      'AI 비서와 대화하다 보면 며칠 전에 정한 조건이 채팅창 위로 밀려 사라집니다. 더 긴 프롬프트 대신 대화창 밖에 체크박스 보드 하나를 깔았더니, 같은 설명을 세 번 하던 일이 줄었어요. 채팅은 지금 하는 지시, 보드는 지금까지 정해진 상태 — 그림 네 장과 직접 눌러보는 카드로 정리한 글.',
    pubDate: new Date('2026-12-07'),
    tags: ['ai', 'workflow', 'context'],
    minutes: 5,
    series: { name: '피클 활용기', part: 1 },
    lang: 'ko',
  },
  {
    url: '/notes/night-builder/',
    title: '자고 일어났더니 피클(Pickle)이 사이트 3개를 짜놨다',
    description:
      '아이디어는 있는데 밤에 코드를 짤 체력이 없었습니다. 그래서 자기 전에 AI 비서에게 문장 한 줄을 던져두고 아침에 결과물을 받았어요. 정적 블로그, 13F 트래커, 정치인 FM 서비스까지 세 프로젝트로 확인한 위임의 경계와, 직접 짤 때와 맡길 때의 시간을 비교하는 위젯을 담았습니다.',
    pubDate: new Date('2026-12-07'),
    tags: ['ai', 'side-project', 'automation'],
    minutes: 6,
    series: { name: '피클 활용기', part: 2 },
    lang: 'ko',
  },
  {
    url: '/notes/pickle-guardrails/',
    title: '피클(Pickle)한테 내 계정 다 맡겨도 될까? — 내가 정한 4가지 권한 선',
    description:
      '조회와 초안은 알아서, 결제와 발신은 내 승인 후에. 일정·메일·쇼핑·코드까지 AI 비서에게 맡기면서 정한 네 가지 권한 선과, 밤새 도는 자동화에서 인증이 걸리는 현실, 지금 하려는 일을 맡겨도 되는지 등급을 매겨보는 위젯을 정리했습니다.',
    pubDate: new Date('2026-12-07'),
    tags: ['ai', 'privacy', 'guardrails'],
    minutes: 6,
    series: { name: '피클 활용기', part: 3 },
    lang: 'ko',
  },
  {
    url: '/notes/ai-assistants-4way/',
    title: 'AI 비서 넷을 다 켜봤습니다 — 피클(Pickle)·닷츠·뮤즈·듀엣, 결국 선은 일상과 업무 사이',
    description:
      '피클(Pickle), 오픈AI 닷츠, 메타 뮤즈, 클로드 듀엣을 같은 일에 써보고 정리했습니다. 결국 갈린 건 성능이 아니라 맥락과 실행 범위였습니다. 목적별 매칭 진단기와 데이터 배치 지도도 함께 넣었어요.',
    pubDate: new Date('2026-12-13'),
    tags: ['ai', 'assistant', 'review'],
    minutes: 9,
    lang: 'ko',
  },
  {
    url: '/notes/blog-redesign/',
    title:
      '블로그가 너무 심플해서 바꿨는데, 진짜 문제는 8.7px짜리 글자였다 — 글은 한 줄도 안 고치고, 보이는 방식만 바꾼 이야기',
    description:
      '블로그를 새로 꾸미다가 그림 속 글자 838개를 재 봤더니, 68%가 화면에서 10px도 안 됐습니다. 코드에 적은 10px이 왜 8.7px로 보였는지, 글은 그대로 두고 어떻게 고쳤는지 직접 밀어 보는 그림으로 정리했어요.',
    pubDate: new Date('2026-12-24'),
    tags: ['astro', 'design', 'svg'],
    minutes: 4,
    lang: 'ko',
  },
];
