/** 장부 한 장의 폭과 왼쪽 여백. 넓은 화면에서는 왼쪽 여백 칸에 제목이, 오른쪽 넓은 칸에 내용이 들어간다. */
export const sheet = 'lg:grid lg:grid-cols-[var(--margin)_minmax(0,1fr)]'
/** 왼쪽 여백 칸 */
export const marginCell = 'px-5 sm:px-8 lg:margin-line lg:px-7'
/** 오른쪽 넓은 칸 */
export const pageCell = 'min-w-0 px-5 sm:px-8 lg:px-12 xl:px-16'
/** 화면 제목 */
export const pageTitle = 'text-[1.875rem] leading-[1.28] font-semibold tracking-[-0.03em] text-balance lg:text-[2.125rem]'
/** 구역 제목 */
export const sectionTitle = 'text-[1.5rem] leading-[1.35] font-semibold tracking-[-0.025em] text-balance'
/** 숫자와 영어 */
export const figure = 'font-name font-normal tabular-nums lining-nums'
export const textLink =
  'inline-flex min-h-11 items-center gap-1.5 text-body font-semibold underline decoration-rule decoration-1 underline-offset-[7px] hover:decoration-current outline-none focus-visible:ring-focus focus-visible:ring-ring'
