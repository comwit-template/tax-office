import { z } from 'zod'
import { isDay } from '@/lib/booking/day'

const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const year = z.number().int().min(2024, '해를 네 자리로 적어 주세요.').max(2099, '해를 네 자리로 적어 주세요.')
const monthDay = (name: string) => z.string().trim().refine((value) => isDay(`2028-${value}`), `${name} 칸을 02-07 처럼 적어 주세요.`)

/** 내 사업의 모양. 신고할 날은 이 셋으로만 정한다. */
export const shapeSchema = z.object({
  who: z.enum(['person', 'corp']),
  /** 법인은 늘 일반과세다. */
  vat: z.enum(['general', 'simple']),
  staff: z.boolean(),
})

/** 신고해서 내는 것, 고지서를 받아 내는 것, 서류만 내는 것 */
export const RULE_KINDS = { file: '신고하고 내요', notice: '고지서로 내요', submit: '서류를 내요' } as const

/** 해마다 돌아오는 날 하나. day 가 31 이면 그 달의 말일이다. 쉬는 날이면 미루는 일은 계산할 때 한다. */
export const ruleDateSchema = z.object({
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  /** 언제 것을 신고하는지 */
  covers: text(24, '어느 기간의 것인지'),
  /** 이 해부터, 이 해까지만 있는 날 */
  since: year.optional(),
  until: year.optional(),
})

/** 신고일 규칙 한 줄. 날짜는 국세청이나 법에서 확인한 것만 적고, 어디에서 확인했는지 basis 에 남긴다. */
export const ruleSchema = z.object({
  id: z.string().min(1).max(40),
  /** 장부 칸에 적는 이름. 칸이 좁아 네 글자까지만 쓴다. */
  name: text(4, '장부에 적는 이름'),
  title: text(30, '이름'),
  kind: z.enum(['file', 'notice', 'submit']),
  who: z.enum(['all', 'person', 'corp']),
  vat: z.enum(['all', 'general', 'simple']),
  /** 직원이 있을 때만 */
  staff: z.boolean(),
  dates: z.array(ruleDateSchema).min(1, '날짜를 한 줄 넘게 적어 주세요.').max(24, '날짜는 스물네 줄까지 적을 수 있어요.'),
  papers: z.array(text(40, '모아 둘 것')).min(1, '모아 둘 것을 하나 넘게 적어 주세요.').max(6, '모아 둘 것은 여섯 개까지 적을 수 있어요.'),
  note: z.string().trim().max(120, '덧붙일 말은 120자까지 쓸 수 있어요.'),
  basis: text(60, '근거'),
})

/** 음력이라 해마다 바뀌는 쉬는 날. 우주항공청이 내는 월력요항에서 옮겨 적는다. */
export const lunarSchema = z.object({ year, seollal: monthDay('설날'), buddha: monthDay('부처님 오신 날'), chuseok: monthDay('추석') })

export const ledgerSchema = z
  .object({
    rules: z.array(ruleSchema).min(1, '신고일을 하나 넘게 적어 주세요.').max(30, '신고일은 서른 줄까지 적을 수 있어요.'),
    lunar: z.array(lunarSchema).max(20),
    /** 선거일과 임시공휴일 */
    extraOff: z.array(z.object({ day: z.string().trim().refine(isDay, '날짜를 2026-06-03 처럼 적어 주세요.'), name: text(20, '쉬는 까닭') })).max(40),
    /** 날짜를 마지막으로 확인한 날 */
    checkedOn: z.string().refine(isDay, '확인한 날을 2026-12-25 처럼 적어 주세요.'),
    /** 장부 아래에 적는 말 */
    note: text(160, '장부 아래 글'),
  })
  .superRefine(({ rules, lunar }, context) => {
    const twice = (list: unknown[]) => new Set(list).size !== list.length
    if (twice(rules.map(({ id }) => id))) context.addIssue({ code: 'custom', path: ['rules'], message: '같은 신고일이 두 번 들어 있어요.' })
    if (twice(lunar.map((item) => item.year))) context.addIssue({ code: 'custom', path: ['lunar'], message: '같은 해가 두 번 들어 있어요.' })
  })

export type Shape = z.infer<typeof shapeSchema>
export type RuleDate = z.infer<typeof ruleDateSchema>
export type Rule = z.infer<typeof ruleSchema>
export type LunarYear = z.infer<typeof lunarSchema>
export type Ledger = z.infer<typeof ledgerSchema>
