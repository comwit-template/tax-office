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
  note: '사업연도가 1월부터 12월인 경우예요. 업종, 매출, 사업을 시작한 때에 따라 날짜와 내는 세금이 달라질 수 있어요.',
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
      note: '바로 앞 여섯 달에 낸 세금의 절반이 고지서로 와요. 그 금액이 50만 원이 안 되면 오지 않아요.', basis: '부가가치세법 제48조 제3항',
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
      note: '바로 앞 여섯 달의 공급가액이 1억 5천만 원이 안 되면 신고하지 않고 고지서로 내요.', basis: '부가가치세법 제48조, 같은 법 시행령 제90조',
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
      note: '1월부터 6월 사이에 세금계산서를 발급했다면 고지서를 기다리지 말고 이날까지 신고해야 해요.', basis: '부가가치세법 제66조',
    },
    {
      id: 'income', name: '종소세', title: '종합소득세 신고', kind: 'file', who: 'person', vat: 'all', staff: false,
      dates: [at(5, 31, '지난해 1~12월분')],
      papers: ['한 해 동안 적은 장부와 영수증', '사업 말고 다른 소득의 원천징수영수증', '연금보험료 납입 내역과 기부금 영수증', '주민등록등본이나 가족관계증명서'],
      note: '개인지방소득세도 같은 날까지예요. 성실신고확인서를 내는 사업자는 6월 30일까지 신고해요.', basis: '소득세법 제70조, 제70조의2, 지방세법 제95조',
    },
    {
      id: 'income-mid', name: '중간예납', title: '종합소득세 중간예납', kind: 'notice', who: 'person', vat: 'all', staff: false,
      dates: [at(11, 30, '1~6월 몫')],
      papers: ['세무서에서 온 납부고지서'],
      note: '지난해 낸 세금의 절반이 고지서로 와요. 올해 새로 시작한 사업자에게는 오지 않아요.', basis: '소득세법 제65조',
    },
    {
      id: 'corp', name: '법인세', title: '법인세 신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(3, 31, '지난해 1~12월분')],
      papers: ['재무상태표와 손익계산서', '이익잉여금처분계산서', '법인 통장과 대출 내역', '한 해 동안 적은 장부와 영수증'],
      note: '성실신고확인서를 내는 법인은 4월 30일까지 신고해요.', basis: '법인세법 제60조, 제60조의2',
    },
    {
      id: 'corp-local', name: '지방세', title: '법인지방소득세 신고', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(4, 30, '지난해 1~12월분')],
      papers: ['법인세 신고서와 세무조정계산서', '사업장이 여러 곳이면 안분명세서'],
      note: '세무서가 아니라 사업장이 있는 시·군·구에 내요.', basis: '지방세법 제103조의23',
    },
    {
      id: 'corp-mid', name: '중간예납', title: '법인세 중간예납', kind: 'file', who: 'corp', vat: 'all', staff: false,
      dates: [at(8, 31, '1~6월 몫')],
      papers: ['지난해 법인세 신고서', '1~6월 장부로 계산할 때는 반년치 결산 자료'],
      note: '지난해 세금의 절반으로 내거나, 올해 여섯 달을 결산해서 내요. 올해 새로 세운 법인은 내지 않아요.', basis: '법인세법 제63조, 제63조의2',
    },
    {
      id: 'pay', name: '원천세', title: '원천세 신고', kind: 'file', who: 'all', vat: 'all', staff: true,
      dates: monthly(10, 1),
      papers: ['급여대장', '상여와 퇴직금 지급 내역', '3.3%를 떼고 준 용역비 내역'],
      note: '직원이 20명 이하이고 세무서의 승인을 받았다면 1월과 7월에 한 번씩 몰아서 낼 수 있어요.', basis: '소득세법 제128조, 같은 법 시행령 제186조',
    },
    {
      id: 'pay-year', name: '지급명세', title: '근로소득 지급명세서', kind: 'submit', who: 'all', vat: 'all', staff: true,
      dates: [at(3, 10, '지난해 1~12월 지급분')],
      papers: ['직원별 연말정산 결과', '지난해 중간에 그만둔 직원의 급여 내역'],
      note: '연말정산은 2월 급여를 줄 때 해요.', basis: '소득세법 제164조',
    },
    {
      id: 'pay-brief', name: '간이명세', title: '근로소득 간이지급명세서', kind: 'submit', who: 'all', vat: 'all', staff: true,
      dates: [at(1, 31, '지난해 7~12월 지급분', { until: 2027 }), at(7, 31, '1~6월 지급분', { until: 2026 }), ...monthly(31, 2, { since: 2027 }), at(1, 31, '지난해 12월 지급분', { since: 2028 })],
      papers: ['급여대장'],
      note: '2027년에 준 급여부터 달마다 내요. 그전까지는 여섯 달마다 냈어요.', basis: '소득세법 제164조의3',
    },
  ],
  // 우주항공청 월력요항. 2026년과 2027년만 넣었다. 다음 해 것은 여름에 나온다.
  lunar: [
    { year: 2026, seollal: '02-17', buddha: '05-24', chuseok: '09-25' },
    { year: 2027, seollal: '02-07', buddha: '05-13', chuseok: '09-15' },
  ],
  extraOff: [{ day: '2026-06-03', name: '지방선거' }],
}
