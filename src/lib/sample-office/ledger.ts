import type { Ledger, RuleDate } from '@/lib/ledger'

const at = (month: number, day: number, covers: string, bounds: Pick<RuleDate, 'since' | 'until'> = {}): RuleDate => ({ month, day, covers, ...bounds })
/** 지난달에 준 급여처럼 달마다 돌아오는 날 */
const monthly = (day: number, from: number, bounds: Pick<RuleDate, 'since' | 'until'> = {}): RuleDate[] =>
  Array.from({ length: 13 - from }, (_, index) => from + index).map((month) => at(month, day, month === 1 ? '지난해 12월 지급분' : `${month - 1}월 지급분`, bounds))

/**
 * 신고일 규칙. 2026-12-25 에 국가법령정보센터의 법 조문과 국세청 「신고납부기한」, 「세무일정」(2026·2027년)에서 확인했다.
 * 확인한 곳과 방법은 docs/ledger.md 에, 국세청 세무일정과 하루씩 견주는 시험은 tests/ledger.test.ts 에 있다.
 * 확인하지 않은 날짜는 넣지 않는다.
 */
export const ledger: Ledger = {
  checkedOn: '2026-12-25',
  note: '사업연도 1~12월 기준입니다. 업종·매출·개업일에 따라 세목과 기한이 다를 수 있습니다.',
  rules: [
    {
      id: 'vat', name: '부가세', title: '부가가치세 확정신고', kind: 'file', who: 'person', vat: 'general', staff: false,
      dates: [at(1, 25, '지난해 7~12월분'), at(7, 25, '1~6월분')],
      papers: ['매출·매입 세금계산서와 계산서', '카드와 현금영수증 매출 내역', '사업에 쓴 카드와 현금영수증', '새로 산 장비와 비품 내역'],
      note: '', basis: '부가가치세법 제49조',
    },
    {
      id: 'vat-notice', name: '예정고지', title: '부가가치세 예정고지', kind: 'notice', who: 'person', vat: 'general', staff: false,
      dates: [at(4, 25, '1~3월 몫'), at(10, 25, '7~9월 몫')],
      papers: ['세무서에서 온 납부고지서'],
      note: '직전 6개월간 낸 세금의 절반을 고지합니다. 이 금액이 50만 원 미만이면 고지하지 않습니다.', basis: '부가가치세법 제48조 제3항',
    },
    {
      id: 'vat-corp', name: '부가세', title: '법인 부가가치세 확정신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(1, 25, '지난해 10~12월분'), at(7, 25, '4~6월분')],
      papers: ['매출·매입 세금계산서와 계산서', '카드와 현금영수증 매출 내역', '법인카드 사용 내역', '새로 산 장비와 비품 내역'],
      note: '', basis: '부가가치세법 제49조',
    },
    {
      id: 'vat-corp-early', name: '예정신고', title: '법인 부가가치세 예정신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(4, 25, '1~3월분'), at(10, 25, '7~9월분')],
      papers: ['매출·매입 세금계산서와 계산서', '카드와 현금영수증 매출 내역', '법인카드 사용 내역'],
      note: '직전 6개월의 공급가액이 1억 5천만 원 미만이면 예정신고 없이 고지서로 납부합니다.', basis: '부가가치세법 제48조, 같은 법 시행령 제90조',
    },
    {
      id: 'vat-simple', name: '부가세', title: '간이과세자 부가가치세 신고', kind: 'file', who: 'person', vat: 'simple', staff: false,
      dates: [at(1, 25, '지난해 1~12월분')],
      papers: ['카드와 현금영수증 매출 내역', '받은 세금계산서', '사업에 쓴 카드와 현금영수증'],
      note: '', basis: '부가가치세법 제67조',
    },
    {
      id: 'vat-simple-notice', name: '예정부과', title: '간이과세자 예정부과', kind: 'notice', who: 'person', vat: 'simple', staff: false,
      dates: [at(7, 25, '1~6월 몫')],
      papers: ['세무서에서 온 납부고지서'],
      note: '1~6월에 세금계산서를 발급했다면 고지서를 기다리지 않고 이날까지 신고합니다.', basis: '부가가치세법 제66조',
    },
    {
      id: 'income', name: '종소세', title: '종합소득세 신고', kind: 'file', who: 'person', vat: 'all', staff: false,
      dates: [at(5, 31, '지난해 1~12월분')],
      papers: ['한 해 동안 적은 장부와 영수증', '사업 말고 다른 소득의 원천징수영수증', '연금보험료 납입 내역과 기부금 영수증', '주민등록등본이나 가족관계증명서'],
      note: '개인지방소득세 기한도 같습니다. 성실신고확인서를 내는 사업자는 6월 30일까지 신고합니다.', basis: '소득세법 제70조, 제70조의2, 지방세법 제95조',
    },
    {
      id: 'income-mid', name: '중간예납', title: '종합소득세 중간예납', kind: 'notice', who: 'person', vat: 'all', staff: false,
      dates: [at(11, 30, '1~6월 몫')],
      papers: ['세무서에서 온 납부고지서'],
      note: '지난해 낸 세금의 절반을 고지합니다. 올해 개업한 사업자에게는 고지하지 않습니다.', basis: '소득세법 제65조',
    },
    {
      id: 'corp', name: '법인세', title: '법인세 신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(3, 31, '지난해 1~12월분')],
      papers: ['재무상태표와 손익계산서', '이익잉여금처분계산서', '법인 통장과 대출 내역', '한 해 동안 적은 장부와 영수증'],
      note: '성실신고확인서를 내는 법인은 4월 30일까지 신고합니다.', basis: '법인세법 제60조, 제60조의2',
    },
    {
      id: 'corp-local', name: '지방세', title: '법인지방소득세 신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(4, 30, '지난해 1~12월분')],
      papers: ['법인세 신고서와 세무조정계산서', '사업장이 여러 곳이면 안분명세서'],
      note: '납부처는 사업장 소재지의 시·군·구입니다.', basis: '지방세법 제103조의23',
    },
    {
      id: 'corp-mid', name: '중간예납', title: '법인세 중간예납', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(8, 31, '1~6월 몫')],
      papers: ['지난해 법인세 신고서', '1~6월 장부로 계산할 때는 반년치 결산 자료'],
      note: '지난해 세금의 절반을 납부하거나 올해 상반기 결산을 기준으로 납부합니다. 올해 설립한 법인은 납부하지 않습니다.', basis: '법인세법 제63조, 제63조의2',
    },
    {
      id: 'pay', name: '원천세', title: '원천세 신고', kind: 'file', who: 'all', vat: 'all', staff: true,
      dates: monthly(10, 1),
      papers: ['급여대장', '상여와 퇴직금 지급 내역', '3.3%를 떼고 준 용역비 내역'],
      note: '직원이 20명 이하이고 세무서의 승인을 받았다면 1월과 7월에 반기별로 납부할 수 있습니다.', basis: '소득세법 제128조, 같은 법 시행령 제186조',
    },
    {
      id: 'pay-year', name: '지급명세', title: '근로소득 지급명세서', kind: 'submit', who: 'all', vat: 'all', staff: true,
      dates: [at(3, 10, '지난해 1~12월 지급분')],
      papers: ['직원별 연말정산 결과', '지난해 중간에 그만둔 직원의 급여 내역'],
      note: '2월 급여 지급 시 연말정산을 합니다.', basis: '소득세법 제164조',
    },
    {
      id: 'pay-brief', name: '간이명세', title: '근로소득 간이지급명세서', kind: 'submit', who: 'all', vat: 'all', staff: true,
      dates: [at(1, 31, '지난해 7~12월 지급분', { until: 2027 }), at(7, 31, '1~6월 지급분', { until: 2026 }), ...monthly(31, 2, { since: 2027 }), at(1, 31, '지난해 12월 지급분', { since: 2028 })],
      papers: ['급여대장'],
      note: '2027년 지급분부터 매월 제출합니다. 그 이전 지급분은 반기별로 제출합니다.', basis: '소득세법 제164조의3',
    },
  ],
  // 우주항공청 월력요항. 2026년과 2027년만 넣었다. 다음 해 것은 여름에 나온다.
  lunar: [
    { year: 2026, seollal: '02-17', buddha: '05-24', chuseok: '09-25' },
    { year: 2027, seollal: '02-07', buddha: '05-13', chuseok: '09-15' },
  ],
  extraOff: [{ day: '2026-06-03', name: '지방선거' }],
}
