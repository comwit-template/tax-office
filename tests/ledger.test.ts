import { describe, expect, it } from 'vitest'
import { weekday } from '@/lib/booking'
import { calendarFile, comingEntries, datesText, dueDay, holidaysOf, ledgerMonths, ledgerSchema, lunarKnown, movedLabel, quarterPages, readDates, rowsOf, shapeLabel, tidyShape, yearEntries, type Shape } from '@/lib/ledger'
import { ledger } from '@/lib/sample-office/ledger'
import { NTS_SCHEDULE } from './nts-schedule'

const person: Shape = { who: 'person', vat: 'general', staff: true }
const corp: Shape = { who: 'corp', vat: 'general', staff: true }
const simple: Shape = { who: 'person', vat: 'simple', staff: false }
const ALL = (['person', 'corp'] as const).flatMap((who) => (['general', 'simple'] as const).flatMap((vat) => [true, false].map((staff): Shape => ({ who, vat, staff }))))
const dues = (shape: Shape, year: number, id: string) => yearEntries(ledger, shape, year).filter(({ rule }) => rule.id === id).map(({ due }) => due.slice(5))

describe('공휴일', () => {
  const only = (year: number) => [...holidaysOf(year, ledger)].map(([day, name]) => `${day.slice(5)} ${name}`).toSorted()
  it('2027년은 천문연구원 월력요항과 같다', () => {
    expect(only(2027)).toEqual([
      '01-01 새해 첫날', '02-06 설날 연휴', '02-07 설날 연휴', '02-08 설날 연휴', '02-09 설날 연휴 대체공휴일', '03-01 삼일절', '05-01 노동절', '05-03 노동절 대체공휴일',
      '05-05 어린이날', '05-13 부처님 오신 날', '06-06 현충일', '07-17 제헌절', '07-19 제헌절 대체공휴일', '08-15 광복절', '08-16 광복절 대체공휴일',
      '09-14 추석 연휴', '09-15 추석 연휴', '09-16 추석 연휴', '10-03 개천절', '10-04 개천절 대체공휴일', '10-09 한글날', '10-11 한글날 대체공휴일', '12-25 성탄절', '12-27 성탄절 대체공휴일',
    ])
  })
  it('2026년의 대체공휴일은 삼일절, 부처님 오신 날, 광복절, 개천절이다', () => {
    expect(only(2026).filter((line) => line.endsWith('대체공휴일'))).toEqual(['03-02 삼일절 대체공휴일', '05-25 부처님 오신 날 대체공휴일', '08-17 광복절 대체공휴일', '10-05 개천절 대체공휴일'])
  })
  it('평일에 두 공휴일이 겹치면 하루만 더 쉰다', () => {
    // 2025년 5월 5일은 어린이날이자 부처님 오신 날이고 6일만 대체공휴일이었다. 추석은 일요일과 겹쳐 8일을 더 쉬었다.
    const days = holidaysOf(2025, { lunar: [{ year: 2025, seollal: '01-29', buddha: '05-05', chuseok: '10-06' }], extraOff: [] })
    expect([...days.keys()].filter((day) => day.startsWith('2025-05')).toSorted()).toEqual(['2025-05-01', '2025-05-05', '2025-05-06'])
    expect(days.get('2025-10-08')).toBe('추석 연휴 대체공휴일')
    expect(days.has('2025-10-09')).toBe(true)
  })
  it('대체공휴일은 주말에 놓이지 않는다', () => {
    for (let year = 2024; year < 2060; year++)
      for (const [day, name] of holidaysOf(year, ledger)) if (name.endsWith('대체공휴일')) expect([0, 6], day).not.toContain(weekday(day))
  })
})

describe('신고 기한은 국세청 세무일정과 같다', () => {
  for (const year of [2026, 2027]) {
    const schedule = NTS_SCHEDULE[year]
    it(`${year}년 개인`, () => {
      for (const id of ['vat', 'income', 'income-mid', 'pay', 'pay-year', 'pay-brief']) expect(dues(person, year, id), id).toEqual(schedule[id])
      // 개인에게는 신고가 아니라 고지지만 내는 날은 예정신고와 같다(부가가치세법 제48조 제3항).
      expect(dues(person, year, 'vat-notice')).toEqual(schedule['vat-corp-early'])
    })
    it(`${year}년 법인`, () => {
      for (const id of ['vat-corp-early', 'corp', 'corp-mid', 'pay', 'pay-year', 'pay-brief']) expect(dues(corp, year, id), id).toEqual(schedule[id])
      expect(dues(corp, year, 'vat-corp')).toEqual(schedule.vat)
    })
    it(`${year}년 간이과세`, () => {
      expect(dues(simple, year, 'vat-simple')).toEqual([schedule.vat[0]])
      expect(dues(simple, year, 'vat-simple-notice')).toEqual([schedule.vat[1]])
    })
  }
  it('법에 적힌 날이 주말이나 공휴일이면 다음 평일이고, 아니면 그대로다', () => {
    expect(dueDay('2027-01-10', ledger)).toEqual({ due: '2027-01-11', moved: '일요일' })
    // 토요일, 일요일, 한글날 대체공휴일을 차례로 지난다.
    expect(dueDay('2027-10-09', ledger)).toEqual({ due: '2027-10-12', moved: '한글날' })
    expect(dueDay('2026-02-28', ledger)).toEqual({ due: '2026-03-03', moved: '토요일' })
    expect(dueDay('2027-05-01', ledger)).toEqual({ due: '2027-05-04', moved: '노동절' })
    expect(dueDay('2027-01-25', ledger)).toEqual({ due: '2027-01-25', moved: null })
    // 해를 넘어가도 새해 첫날을 함께 뺀다.
    expect(dueDay('2028-12-31', ledger).due).toBe('2029-01-02')
  })
  it('어느 모양이든 기한은 모두 평일이고 법에 적힌 날보다 빠르지 않다', () => {
    for (const shape of ALL)
      for (let year = 2026; year < 2036; year++)
        for (const { due, lawful, id } of yearEntries(ledger, shape, year)) {
          expect([0, 6], id).not.toContain(weekday(due))
          expect(due >= lawful, id).toBe(true)
        }
  })
})

describe('사업 모양', () => {
  const ids = (shape: Shape) => [...new Set(yearEntries(ledger, shape, 2027).map(({ rule }) => rule.id))].toSorted()
  it('모양에 맞는 신고만 나온다', () => {
    expect(ids(simple)).toEqual(['income', 'income-mid', 'vat-simple', 'vat-simple-notice'])
    expect(ids({ ...person, staff: false })).toEqual(['income', 'income-mid', 'vat', 'vat-notice'])
    expect(ids({ ...corp, staff: false })).toEqual(['corp', 'corp-local', 'corp-mid', 'vat-corp', 'vat-corp-early'])
    expect(ids(corp).filter((id) => id.startsWith('pay'))).toEqual(['pay', 'pay-brief', 'pay-year'])
  })
  it('법인은 간이과세를 골라도 일반과세로 본다', () => {
    expect(tidyShape({ ...corp, vat: 'simple' })).toEqual(corp)
    expect(ids({ ...corp, vat: 'simple' })).toEqual(ids(corp))
    expect(shapeLabel(corp)).toBe('법인 · 직원 있음')
    expect(shapeLabel(simple)).toBe('개인 · 간이과세 · 직원 없음')
  })
})

describe('장부에 적기', () => {
  it('다가오는 날은 오늘을 넣고, 해가 바뀌어도 이어진다', () => {
    expect(comingEntries(ledger, { ...person, staff: false }, '2026-12-25')[0]).toMatchObject({ due: '2027-01-25', covers: '지난해 7~12월분' })
    expect(comingEntries(ledger, person, '2027-01-11')[0].due).toBe('2027-01-11')
    expect(comingEntries(ledger, person, '2027-01-12')[0].due).toBe('2027-01-25')
  })
  it('미룬 날이 다음 달이면 다음 달 칸에 적는다', () => {
    const months = ledgerMonths(ledger, person, 2027)
    expect(months).toHaveLength(12)
    expect(months[0].map(({ due }) => due)).toEqual(['2027-01-11', '2027-01-25'])
    // 1월 31일이 일요일이다.
    expect(months[1].map(({ due }) => due)).toEqual(['2027-02-01', '2027-02-10'])
  })
  it('한 해의 신고를 빠짐없이 한 번씩 적는다', () => {
    for (const shape of ALL) {
      const written = ledgerMonths(ledger, shape, 2027).flat()
      expect(new Set(written.map(({ id }) => id)).size).toBe(written.length)
      for (const [index, entries] of ledgerMonths(ledger, shape, 2027).entries()) {
        const rows = rowsOf(entries)
        expect(new Set(rows).size, `${index + 1}월`).toBe(rows.length)
        expect(rows.every((row) => row >= 1 && row <= 31), `${index + 1}월`).toBe(true)
        expect(rows).toEqual(rows.toSorted((a, b) => a - b))
      }
    }
  })
  it('같은 날은 아랫줄에, 말일은 위로 올려 적는다', () => {
    expect(rowsOf([{ due: '2027-03-10' }, { due: '2027-03-10' }, { due: '2027-03-31' }, { due: '2027-03-31' }])).toEqual([10, 11, 30, 31])
  })
  it('휴대폰은 석 달씩 네 장이고 한 해를 모두 담는다', () => {
    const pages = quarterPages(ledger, person, '2026-12-25')
    expect(pages.map((page) => page.map(({ month }) => month))).toEqual([['2026-12', '2027-01', '2027-02'], ['2027-03', '2027-04', '2027-05'], ['2027-06', '2027-07', '2027-08'], ['2027-09', '2027-10', '2027-11']])
    for (const { month, entries } of pages.flat()) expect(entries.every(({ due }) => due.startsWith(month))).toBe(true)
  })
  it('설날과 추석을 넣은 해를 안다', () => {
    expect([2026, 2027, 2028].map((year) => lunarKnown(year, ledger))).toEqual([true, true, false])
  })
})

describe('관리자가 고치는 글', () => {
  it('날짜를 글로 바꿨다가 되돌리면 그대로다', () => {
    for (const { dates, id } of ledger.rules) expect(readDates(datesText(dates)), id).toEqual({ dates })
  })
  it('읽지 못한 줄을 알려 준다', () => {
    expect(readDates('13-1 어느 달')).toHaveProperty('error')
    expect(readDates('1월 25일')).toHaveProperty('error')
    expect(readDates(' ')).toHaveProperty('error')
  })
  it('견본이 입력 한도 안에 있다', () => {
    expect(ledgerSchema.safeParse(ledger).error).toBeUndefined()
  })
})

describe('달력 파일', () => {
  const entries = comingEntries(ledger, person, '2026-12-25').slice(0, 3)
  const file = calendarFile(entries, new Date('2026-12-25T00:00:00Z'))
  it('고른 날만 하루짜리 일정으로 넣는다', () => {
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(3)
    expect(file).toContain('DTSTART;VALUE=DATE:20270111\r\nDTEND;VALUE=DATE:20270112')
    expect(file.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
  it('한 줄이 75바이트를 넘지 않고, 이어 붙이면 글이 그대로다', () => {
    for (const line of file.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(file.replaceAll('\r\n ', '')).toContain(movedLabel(entries[0])!.replaceAll(',', '\\,'))
  })
  it('사업 모양은 넣지 않는다', () => {
    expect(file).not.toMatch(/개인|일반과세|직원 있음/)
  })
})
