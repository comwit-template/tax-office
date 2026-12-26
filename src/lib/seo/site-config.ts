/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "이븐섬 세무회계",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 사무소 정보를 따른다. */
  wordmark: "Even Sum",
  title: "이븐섬 세무회계 | 연간 세금 신고 일정",
  description: "사업자 유형과 직원 유무에 따른 신고 기한과 준비 서류, 세무사별 상담 가능 시간을 확인할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
