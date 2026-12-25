/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "이븐섬 세무회계",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 사무소 정보를 따른다. */
  wordmark: "Even Sum",
  title: "이븐섬 세무회계 | 내 사업의 일 년",
  description: "개인인지 법인인지, 직원이 있는지 고르면 한 해 동안 신고할 날과 모아 둘 서류가 열두 칸 장부에 적혀요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
