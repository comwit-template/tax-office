import type { ImageAsset } from '@/lib/image'
import { weekday } from '@/lib/booking'
import { holidaysOf } from '@/lib/ledger'
import type { MemberInput, Office, QuestionInput } from '@/lib/office'
import { ledger } from './ledger'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/office/${name}.webp`, width, height, thumb: `/office/${name}-s.webp` })
/** 책상과 사무실은 가로 3:2 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 세무사와 휴대폰용 책상은 세로 4:5 */
const tall = (name: string) => photo(name, 1024, 1280)
const at = (hour: number, minute = 0) => hour * 60 + minute

const day = { open: true, opensAt: at(9, 30), closesAt: at(18), lunch: true }
const rest = { ...day, open: false }

export const office: Office = {
  name: 'Even Sum',
  koreanName: '이븐섬 세무회계',
  ledger,
  tasks: [
    {
      id: 'first', name: '첫 상담', summary: '상담할 업무와 예상 비용을 확인합니다.', minutes: 40,
      when: '어디까지 직접 신고하고 어떤 일을 맡길지 함께 정합니다.',
      does: ['사업자 유형과 연간 신고 일정 확인', '직접 처리할 업무와 대리 업무 구분', '업무 범위를 정한 뒤 견적서 제공'],
      papers: ['사업자등록증', '지난해 신고서(있는 경우)'],
      ruleIds: [], image: null,
    },
    {
      id: 'books', name: '장부 기장', summary: '매월 매출과 비용을 장부에 기록합니다.', minutes: 50,
      when: '매달 누락한 증빙을 확인하고 분기마다 사업 실적을 검토합니다.',
      does: ['세금계산서와 카드 내역을 월별로 기장', '해당 월에 빠진 증빙 요청', '분기별 장부 검토'],
      papers: ['최근 석 달 통장 내역', '쓰고 있는 장부나 엑셀 파일'],
      ruleIds: [], image: wide('desk-books'),
    },
    {
      id: 'vat', name: '부가가치세', summary: '매출·매입 자료와 공제 항목을 검토합니다.', minutes: 30,
      when: '신고 전에 세금계산서와 카드 내역을 대조하고 공제 여부를 확인합니다.',
      does: ['매출·매입 내역 대조', '매입세액 불공제 항목 구분', '의뢰인 확인 후 신고서 제출'],
      papers: ['매출·매입 세금계산서', '사업에 쓴 카드 내역'],
      ruleIds: ['vat', 'vat-notice', 'vat-corp', 'vat-corp-early', 'vat-simple', 'vat-simple-notice'], image: wide('desk-receipts'),
    },
    {
      id: 'income', name: '종합소득세', summary: '지난해 사업소득과 그 밖의 소득을 함께 검토합니다.', minutes: 40,
      when: '개인사업자와 프리랜서의 소득 내역을 확인하고 신고 방법을 정합니다.',
      does: ['장부와 경비율 중 적용할 신고 방식 검토', '사업소득 외 합산할 소득 확인', '11월 중간예납 고지 안내'],
      papers: ['지난해 신고서', '다른 소득의 원천징수영수증'],
      ruleIds: ['income', 'income-mid'], image: null,
    },
    {
      id: 'corp', name: '법인 결산과 법인세', summary: '법인 결산부터 법인세 신고까지 맡습니다.', minutes: 60,
      when: '첫 결산을 앞둔 법인도 필요한 자료부터 차례로 준비할 수 있습니다.',
      does: ['12월부터 결산 준비 목록 제공', '재무상태표와 손익계산서 작성 및 설명', '법인지방소득세 신고와 8월 중간예납 처리'],
      papers: ['법인 등기부등본과 정관', '지난해 결산서'],
      ruleIds: ['corp', 'corp-local', 'corp-mid'], image: null,
    },
    {
      id: 'pay', name: '급여와 원천세', summary: '급여명세서 작성과 원천세 신고를 맡습니다.', minutes: 30,
      when: '직원을 처음 채용하면 급여 지급부터 연말정산까지 필요한 절차를 확인합니다.',
      does: ['급여대장과 급여명세서 작성', '원천세 신고와 지급명세서 제출', '2월 직원별 연말정산'],
      papers: ['근로계약서', '최근 급여 내역'],
      ruleIds: ['pay', 'pay-year', 'pay-brief'], image: wide('desk-pay'),
    },
    {
      id: 'start', name: '사업 시작', summary: '사업자 유형별 신고 일정과 등록 서류를 비교합니다.', minutes: 40,
      when: '사업자등록 전에 개인과 법인, 일반과세와 간이과세의 차이를 확인합니다.',
      does: ['사업자 유형별 세금 신고 일정 비교', '사업자등록에 필요한 서류 안내', '개업 첫해에 보관할 증빙 정리'],
      papers: ['사업장 임대차계약서', '하려는 일을 적은 메모'],
      ruleIds: [], image: wide('desk-start'),
    },
  ],
  feeText: '사업 규모와 증빙 건수에 따라 수임료가 달라집니다. 상담 후 업무별 견적서를 드리고 견적 금액으로 진행합니다.',
  feeBlank: '상담 후 견적',
  fees: [
    { name: '첫 상담', price: '', basis: '상담 시간과 검토할 서류의 양' },
    { name: '월 기장료', price: '', basis: '월 매출, 세금계산서·카드 전표 건수, 직원 수' },
    { name: '부가가치세 신고', price: '', basis: '신고 기간의 매출·매입 건수' },
    { name: '종합소득세 신고', price: '', basis: '장부 작성 여부와 소득 종류' },
    { name: '법인 결산과 세무조정', price: '', basis: '연 매출과 자산 규모, 결산 자료 준비 상태' },
    { name: '급여와 원천세', price: '', basis: '직원 수와 월별 입·퇴사자 수' },
  ],
  staff: [
    { name: '노아린', role: '장부 정리' },
    { name: '구태인', role: '급여와 서류' },
  ],
  rooms: [
    { name: '사무소 입구', text: '4층 승강기에서 내려 오른쪽 끝으로 오시면 됩니다.', image: wide('room-door') },
    { name: '상담실', text: '장부와 신고서를 함께 검토합니다.', image: wide('room-table') },
    { name: '서류 보관실', text: '의뢰인 이름을 가리고 서류를 잠금 보관합니다.', image: wide('room-shelf') },
  ],
  desk: { text: '신고 기한과 준비 서류를\n함께 확인합니다.', image: wide('desk'), mobileImage: tall('desk-m') },
  hours: {
    week: [rest, day, day, day, day, day, rest],
    lunch: { from: at(12), to: at(13) },
    // 장부와 같은 공휴일을 쓴다. 주말은 이미 닫혀 있어 뺀다.
    closures: ledger.lunar.flatMap(({ year }) => [...holidaysOf(year, ledger)].map(([date, name]) => ({ day: date, name: name.slice(0, 20) }))).filter(({ day: date }) => ![0, 6].includes(weekday(date))),
  },
  booking: { step: 30, buffer: 10, lead: 120, months: 2 },
  guides: [
    { title: '서류가 부족해도 상담할 수 있나요?', text: '준비한 서류만 가져오셔도 됩니다. 상담 중에 추가로 필요한 서류를 정리해 드립니다.' },
    { title: '전화로도 되나요?', text: '전화와 화상 상담 모두 가능합니다. 서류를 함께 검토하려면 방문 상담을 권합니다.' },
    { title: '주민등록번호가 필요한가요?', text: '홈페이지에서는 주민등록번호, 홈택스 비밀번호, 인증서를 받지 않습니다. 업무를 맡긴 뒤 필요한 정보만 대면으로 받습니다.' },
    { title: '세무사를 바꾸려면 어떻게 하나요?', text: '기존 사무소에서 장부와 신고서를 인계받는 절차를 안내합니다.' },
  ],
  location: {
    address: '○○시 ○○구 느린길 24, 4층',
    mapUrl: '',
    steps: [
      { place: '○○역 3번 출구', left: '250m' },
      { place: '우체국 앞 횡단보도', left: '110m' },
      { place: '1층에 꽃집이 있는 건물', left: '20m' },
      { place: '승강기로 4층', left: '도착' },
    ],
    guides: [
      { title: '버스', text: '○○구청 정류장에서 우체국 방면으로 도보 약 3분입니다.' },
      { title: '주차', text: '건물 뒤 주차 공간이 협소합니다. 방문 전 전화로 문의해 주세요.' },
      { title: '서류가 무거우면', text: '1층에서 전화하시면 손수레를 가지고 내려갑니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '서지온', licenseNumber: '제00000호', businessNumber: '000-00-00000' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심과 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): MemberInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? day.opensAt, closesAt: days[index]?.[1] ?? day.closesAt }))

const FULL: [number, number] = [day.opensAt, day.closesAt]

export const members: (MemberInput & { slug: string })[] = [
  {
    slug: 'seo',
    name: '서지온',
    role: '대표 세무사',
    line: '개인사업자 기장과 소득세',
    intro: '사업장 매출과 비용을 장부에 정리하고, 종합소득세 신고 전에 신고서 항목을 함께 확인합니다.',
    photo: null,
    license: '제00000호',
    career: [],
    taskIds: ['first', 'books', 'vat', 'income', 'start'],
    week: week({ 1: FULL, 2: FULL, 3: FULL, 5: FULL }),
    active: true,
  },
  {
    slug: 'han',
    name: '한유담',
    role: '세무사',
    line: '법인 결산과 법인세 신고',
    intro: '첫 결산에 필요한 서류를 안내하고 재무상태표와 손익계산서의 주요 항목을 설명합니다.',
    photo: null,
    license: '제00000호',
    career: [],
    taskIds: ['first', 'books', 'vat', 'corp', 'start'],
    week: week({ 1: FULL, 2: FULL, 4: FULL, 5: FULL }),
    active: true,
  },
  {
    slug: 'mun',
    name: '문해인',
    role: '세무사',
    line: '급여 관리와 원천세 신고',
    intro: '직원별 급여와 원천세를 정리합니다. 부가가치세 신고에 필요한 매출·매입 자료도 검토합니다.',
    photo: null,
    license: '제00000호',
    career: [],
    taskIds: ['first', 'vat', 'income', 'pay'],
    week: week({ 2: FULL, 3: FULL, 4: FULL, 5: [at(13), at(18)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'how', label: '어떻게 상담할까요?', kind: 'choice', options: ['사무실에서', '전화로', '화상으로'], required: true },
  { id: 'now', label: '현재 세무 업무를 맡긴 곳이 있나요?', kind: 'choice', options: ['없음', '있음'], required: false },
  { id: 'more', label: '미리 알려 주실 것', kind: 'text', options: [], required: false },
]
