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
      id: 'first', name: '첫 상담', summary: '사업 이야기부터 들어요.', minutes: 40,
      when: '세무사를 처음 만나거나, 무엇을 맡겨야 할지 모르겠을 때 골라 주세요.',
      does: ['사업 모양과 한 해 신고일을 함께 살펴봐요', '직접 할 수 있는 일과 맡길 일을 나눠요', '맡길 일이 정해지면 견적서를 드려요'],
      papers: ['사업자등록증', '지난해 신고서가 있으면 함께'],
      ruleIds: [], image: null,
    },
    {
      id: 'books', name: '장부 기장', summary: '달마다 들어오고 나간 돈을 적어요.', minutes: 50,
      when: '영수증이 쌓이기만 하거나, 지금 얼마를 벌고 있는지 모르겠을 때예요.',
      does: ['세금계산서와 카드 내역을 달마다 장부에 옮겨요', '빠진 증빙을 그달에 바로 여쭤봐요', '석 달에 한 번 숫자를 같이 읽어요'],
      papers: ['최근 석 달 통장 내역', '쓰고 있는 장부나 엑셀 파일'],
      ruleIds: [], image: wide('desk-books'),
    },
    {
      id: 'vat', name: '부가가치세', summary: '1월과 7월, 법인은 4월과 10월도 챙겨요.', minutes: 30,
      when: '신고할 날이 가까운데 세금계산서와 카드 내역이 아직 흩어져 있을 때예요.',
      does: ['매출과 매입을 하나씩 맞춰 봐요', '공제받을 수 없는 것을 먼저 골라내요', '신고서를 보여 드리고 확인받은 뒤에 내요'],
      papers: ['매출·매입 세금계산서', '사업에 쓴 카드 내역'],
      ruleIds: ['vat', 'vat-notice', 'vat-corp', 'vat-corp-early', 'vat-simple', 'vat-simple-notice'], image: wide('desk-receipts'),
    },
    {
      id: 'income', name: '종합소득세', summary: '지난 한 해를 5월에 닫아요.', minutes: 40,
      when: '혼자 일하거나 가게를 하면서 한 해 소득을 신고해야 할 때예요.',
      does: ['장부로 신고할지, 경비율로 신고할지 함께 정해요', '사업 말고 다른 소득도 빠짐없이 합쳐요', '11월에 오는 고지서까지 미리 알려 드려요'],
      papers: ['지난해 신고서', '다른 소득의 원천징수영수증'],
      ruleIds: ['income', 'income-mid'], image: null,
    },
    {
      id: 'corp', name: '법인 결산과 법인세', summary: '결산을 마치고 3월에 신고해요.', minutes: 60,
      when: '법인을 세우고 첫 결산을 앞두었거나, 결산 자료를 어디부터 모을지 막막할 때예요.',
      does: ['12월부터 결산 준비 목록을 드려요', '재무상태표와 손익계산서를 만들어 설명해요', '법인지방소득세와 8월 중간예납까지 이어서 해요'],
      papers: ['법인 등기부등본과 정관', '지난해 결산서'],
      ruleIds: ['corp', 'corp-local', 'corp-mid'], image: null,
    },
    {
      id: 'pay', name: '급여와 원천세', summary: '급여를 주는 달마다 다음 달 10일까지예요.', minutes: 30,
      when: '첫 직원을 뽑았거나, 급여명세서와 신고를 한꺼번에 맡기고 싶을 때예요.',
      does: ['급여대장과 급여명세서를 만들어요', '원천세와 지급명세서를 제때 내요', '2월 연말정산을 직원별로 정리해요'],
      papers: ['근로계약서', '최근 급여 내역'],
      ruleIds: ['pay', 'pay-year', 'pay-brief'], image: wide('desk-pay'),
    },
    {
      id: 'start', name: '사업 시작', summary: '등록하기 전에 정할 것을 같이 정해요.', minutes: 40,
      when: '사업자등록을 앞두고 개인과 법인, 일반과세와 간이과세 사이에서 고민할 때예요.',
      does: ['사업 모양마다 달라지는 신고일을 견주어 봐요', '사업자등록에 필요한 서류를 알려 드려요', '첫해에 챙길 증빙을 정리해 드려요'],
      papers: ['사업장 임대차계약서', '하려는 일을 적은 메모'],
      ruleIds: [], image: wide('desk-start'),
    },
  ],
  feeText: '사업 크기와 영수증 양에 따라 달라요. 상담한 뒤 하는 일을 하나씩 적은 견적서를 드리고, 그 금액으로 시작해요.',
  feeBlank: '상담 뒤 견적서',
  fees: [
    { name: '첫 상담', price: '', basis: '상담 시간과 살펴볼 서류의 양을 보고 정해요.' },
    { name: '달마다 기장', price: '', basis: '한 달 매출, 세금계산서와 카드 전표의 수, 직원 수를 봐요.' },
    { name: '부가가치세 신고', price: '', basis: '신고 기간의 매출과 매입 건수를 봐요.' },
    { name: '종합소득세 신고', price: '', basis: '장부가 있는지, 소득이 몇 가지인지 봐요.' },
    { name: '법인 결산과 세무조정', price: '', basis: '한 해 매출과 자산, 결산 자료의 상태를 봐요.' },
    { name: '급여와 원천세', price: '', basis: '직원 수와 달마다 드나드는 사람의 수를 봐요.' },
  ],
  staff: [
    { name: '노아린', role: '장부 정리' },
    { name: '구태인', role: '급여와 서류' },
  ],
  rooms: [
    { name: '들어오는 곳', text: '4층 승강기에서 내려 오른쪽 끝이에요. 문은 열려 있어요.', image: wide('room-door') },
    { name: '상담하는 자리', text: '둥근 책상에 나란히 앉아 같은 장부를 봐요.', image: wide('room-table') },
    { name: '서류를 두는 방', text: '맡긴 서류는 이름을 가린 상자에 넣어 잠가 둬요.', image: wide('room-shelf') },
  ],
  desk: { text: '날짜는 저희가 기억할게요.\n사장님은 가게를 보세요.', image: wide('desk'), mobileImage: tall('desk-m') },
  hours: {
    week: [rest, day, day, day, day, day, rest],
    lunch: { from: at(12), to: at(13) },
    // 장부와 같은 공휴일을 쓴다. 주말은 이미 닫혀 있어 뺀다.
    closures: ledger.lunar.flatMap(({ year }) => [...holidaysOf(year, ledger)].map(([date, name]) => ({ day: date, name: name.slice(0, 20) }))).filter(({ day: date }) => ![0, 6].includes(weekday(date))),
  },
  booking: { step: 30, buffer: 10, lead: 120, months: 2 },
  guides: [
    { title: '서류를 다 못 모았어요', text: '있는 것만 가져오셔도 돼요. 무엇이 빠졌는지는 상담하면서 적어 드려요.' },
    { title: '전화로도 되나요?', text: '돼요. 신청할 때 전화나 화상을 골라 주세요. 서류를 함께 봐야 하면 오시는 편이 빨라요.' },
    { title: '주민등록번호가 필요한가요?', text: '홈페이지로는 받지 않아요. 홈택스 비밀번호와 인증서도 마찬가지예요. 맡기기로 정한 뒤에 필요한 만큼만 만나서 받아요.' },
    { title: '다른 세무사에게 맡기고 있어요', text: '지금 맡긴 곳의 장부와 신고서를 옮겨 받는 순서부터 알려 드려요.' },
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
      { title: '버스', text: '○○구청 정류장에서 내려 우체국 쪽으로 3분쯤 걸어요.' },
      { title: '차', text: '건물 뒤에 세울 수 있어요. 자리가 적으니 오시기 전에 전화해 주세요.' },
      { title: '서류가 무거우면', text: '1층에서 전화 주세요. 손수레를 가지고 내려가요.' },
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
    line: '숫자보다 가게 이야기를 먼저 여쭤봐요.',
    intro: '개인사업자의 장부와 종합소득세를 주로 맡아요. 카페와 작업실, 온라인 가게 사장님을 자주 만나요. 신고서를 내기 전에 줄마다 짚어 드려요.',
    photo: tall('member-seo'),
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
    line: '결산은 3월이 아니라 12월에 시작해요.',
    intro: '작은 법인의 결산과 법인세를 맡아요. 이제 막 법인을 세운 분과 첫 결산부터 함께해요. 대표님이 혼자 읽을 수 있는 결산서를 만들어요.',
    photo: tall('member-han'),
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
    line: '첫 직원을 뽑은 날부터 챙길 게 늘어요.',
    intro: '급여와 원천세, 부가가치세를 맡아요. 직원이 드나드는 가게와 작은 회사가 많아요. 달마다 물어보는 것을 한 장으로 줄여 드려요.',
    photo: tall('member-mun'),
    license: '제00000호',
    career: [],
    taskIds: ['first', 'vat', 'income', 'pay'],
    week: week({ 2: FULL, 3: FULL, 4: FULL, 5: [at(13), at(18)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'how', label: '어떻게 상담할까요?', kind: 'choice', options: ['사무실에서', '전화로', '화상으로'], required: true },
  { id: 'now', label: '지금 맡긴 세무사가 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false },
  { id: 'more', label: '미리 알려 주실 것', kind: 'text', options: [], required: false },
]
