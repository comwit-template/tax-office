/**
 * 세무사 광고에서 조심할 말. 세무사법 제12조의7, 같은 법 시행령 제33조(2026-06-24 시행),
 * 국세청 고시 「세무사 등에게 금지되는 광고에 관한 규정」을 따랐다. 어디를 보고 정했는지는 docs/advertising.md 에 있다.
 * 근거 자료가 있으면 쓸 수 있는 말도 있어 저장을 막지 않고 알려만 준다.
 */
const WORDS: [RegExp, string][] = [
  [/최고|최대|최초|유일|1위|일등|넘버원|독보|No\.? ?1/gi, '다른 사무소보다 낫다는 말'],
  [/최저가|최저 수임료|가장 (싼|저렴)|업계 평균|타 ?사무소|다른 (세무사|사무소|세무법인)보다/g, '수임료나 실력을 견주는 말'],
  [/무료|공짜|0원/g, '근거 없는 무료'],
  [/환급(액|률)? ?(보장|평균)|평균 환급|환급률|절세율|성공률|승소율|\d+% ?(환급|절세)/g, '근거 없는 숫자나 환급 약속'],
  [/(환급|절세|승인|인용)[^.]{0,8}(보장|약속|확실|무조건)|100%|반드시 (줄|돌려)/g, '결과를 약속하는 말'],
  [/경품|상품권|사은품|캐시백|수임료 (할인|면제|감면)/g, '맡기게 하려고 주는 돈이나 물건'],
  [/세무조사[^.]{0,8}(막아|피하|안 나오|면제)|탈세|가공 ?경비/g, '부정한 방법'],
  [/국세청 (출신|인맥|전관)|전관|수임제한 해제/g, '공직에 있던 것을 내세우는 말'],
  [/(상속|양도|병의원|부동산|스타트업|세무조사) ?전문 ?(세무사|회계사)?/g, '법에 없는 전문 자격'],
]

export type AdProblem = { word: string; reason: string }
/** 글, 목록, 묶음 어디에 있든 찾는다. 같은 말은 한 번만 알려 준다. */
export function adProblems(value: unknown): AdProblem[] {
  const found = new Map<string, AdProblem>()
  const walk = (child: unknown) => {
    if (typeof child === 'string') for (const [pattern, reason] of WORDS) for (const [word] of child.matchAll(pattern)) found.set(word, { word, reason })
    else if (child && typeof child === 'object') for (const item of Object.values(child)) walk(item)
  }
  walk(value)
  return [...found.values()]
}
