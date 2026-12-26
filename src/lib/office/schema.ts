import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'
import { ledgerSchema, shapeSchema } from '@/lib/ledger'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-office`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 맡는 일 하나. minutes 는 상담표에서 차지하는 시간이다. */
export const taskSchema = z.object({
  id: itemId,
  name: text(16, '이름'),
  summary: text(60, '한 줄 설명'),
  minutes: length(10, 240, '상담 시간'),
  /** 어떤 분께 맞는지 */
  when: text(200, '어떤 분께'),
  /** 사무소가 하는 일 */
  does: z.array(text(60, '하는 일')).min(1, '하는 일을 한 줄 넘게 적어 주세요.').max(8, '하는 일은 여덟 줄까지 적을 수 있어요.'),
  /** 상담에 가져오면 좋은 것. 신고할 때 모을 서류는 장부의 신고일에 적는다. */
  papers: z.array(text(40, '가져올 것')).max(6, '가져올 것은 여섯 개까지 적을 수 있어요.'),
  /** 이 일을 맡기면 사무소가 챙기는 신고일. 장부에서 고른 신고가 어느 일로 이어질지도 이것으로 정한다. */
  ruleIds: z.array(z.string().max(40)).max(30),
  /** 책상 사진 가로 3:2 */
  image: imageSchema.nullable(),
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 세무사 등록을 하지 않은 사람에게 쓰면 안 되는 이름(세무사법 제20조 제2항, 시행령 제33조 제2항 제4호) */
const notAdvisor = (value: string) => !/세무사|회계사|변호사|세무자문/.test(value)

/** 사무소 정보와 장부. 한 벌만 있어서 JSON 하나로 저장한다. */
export const officeSchema = z
  .object({
    /** 장부 표지 칸에 들어가는 영어 이름 */
    name: text(16, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 첫 화면의 장부. 신고일 규칙과 쉬는 날 */
    ledger: ledgerSchema,
    tasks: z.array(taskSchema).min(1, '맡는 일을 하나 넘게 적어 주세요.').max(12, '맡는 일은 열두 개까지 넣을 수 있어요.'),
    /** 수임료를 정하는 방법 */
    feeText: text(200, '수임료를 정하는 방법'),
    /** 금액을 비워 둔 칸에 대신 적는 말 */
    feeBlank: text(24, '금액 대신 적는 말'),
    /** 우리 사무소의 수임료. 다른 사무소와 견주는 말은 넣지 않는다. */
    fees: z.array(z.object({ name: text(30, '항목'), price: optional(30), basis: text(80, '무엇을 보고 정하는지') })).max(30),
    /** 세무사가 아닌 직원 */
    staff: z
      .array(z.object({ name: text(20, '이름'), role: text(20, '하는 일').refine(notAdvisor, '세무사가 아닌 직원에게는 세무사, 회계사라는 말을 쓸 수 없어요.') }))
      .max(20),
    /** 사무실 사진 */
    rooms: z
      .array(z.object({ name: text(20, '이름'), text: text(160, '글'), /** 가로 3:2 */ image: imageSchema }))
      .max(6, '사무실 사진은 여섯 장까지 넣을 수 있어요.'),
    /** 첫 화면 아래의 책상. 넓은 화면은 가로 3:2, 휴대폰은 세로 4:5 */
    desk: z.object({ text: text(80, '책상 사진 옆 글'), image: imageSchema, mobileImage: imageSchema }),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심시간이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: length(10, 60, '시각 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    /** 상담 전에 자주 묻는 것 */
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      mapUrl: link,
      steps: z.array(z.object({ place: text(24, '지나는 곳'), left: text(10, '남은 거리') })).min(1, '오는 길을 한 곳 넘게 적어 주세요.').max(6, '오는 길은 여섯 곳까지 적을 수 있어요.'),
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      /** 광고에 이름을 적는 세무사. 홈페이지에는 사무소 이름과 등록된 세무사의 이름을 함께 적어야 한다(세무사법 시행령 제33조 제1항). */
      owner: text(20, '대표 세무사'),
      licenseNumber: text(30, '세무사 등록번호'),
      businessNumber: optional(20),
    }),
  })
  .superRefine(({ tasks, ledger }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (new Set(tasks.map(({ id }) => id)).size !== tasks.length) issue('tasks', '같은 일이 두 번 들어 있어요.')
    for (const { name, ruleIds } of tasks)
      if (ruleIds.some((id) => !ledger.rules.some((rule) => rule.id === id))) issue('tasks', `‘${name}’에 장부에 없는 신고일이 들어 있어요.`)
  })

/** 세무사 한 명. 등록한 세무사만 넣는다. 일하는 시간은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const memberSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  intro: text(300, '소개'),
  /** 세로 4:5 */
  photo: imageSchema.nullable(),
  /** 한국세무사회 등록번호. 비워 둘 수 없다. */
  license: text(30, '세무사 등록번호'),
  /** 확인한 약력만 적는다. */
  career: z.array(text(60, '약력')).max(12, '약력은 열두 줄까지 적을 수 있어요.'),
  taskIds: z.array(itemId).min(1, '맡는 일을 하나 넘게 골라 주세요.').max(20),
  /** 일요일부터 토요일까지 일하는 시간. 점심시간과 사무소가 쉬는 날은 사무소 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 상담을 신청할 때 더 묻는 것. 사무소마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문').refine((value) => !/주민(등록)?번호|비밀번호|인증서|계좌번호/.test(value), '주민등록번호, 홈택스 비밀번호, 인증서는 홈페이지에서 받지 않아요.'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '상담 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

/** 상담에 담는 사업 모양과 표시한 날. marks 는 장부의 `Entry.id` 다. */
export const carriedSchema = shapeSchema.extend({ marks: z.array(z.string().max(60)).max(40, '표시한 날은 마흔 개까지 담을 수 있어요.') })
/** 신청에 남기는 모양. 규칙이 나중에 바뀌어도 그때 본 이름과 날짜가 남는다. */
export const keptShapeSchema = shapeSchema.extend({ marks: z.array(z.object({ title: z.string(), due: z.string() })) })

export const bookingSchema = z.object({
  memberId: z.string().min(1).max(60),
  taskId: itemId,
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  /** 장부에서 고른 사업 모양. 담지 않으면 null 이다. */
  shape: carriedSchema.nullable(),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 고객이 본 시간. 그 사이 상담 시간이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
