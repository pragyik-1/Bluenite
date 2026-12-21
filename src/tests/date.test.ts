import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  buildMonthWeeks,
  daysInMonth,
  getWeekdayNames,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  toDateKey,
} from '../lib/date'

describe('date helpers', () => {
  it('normalizes to the start of a day and month', () => {
    const date = new Date(2024, 4, 17, 14, 30, 15)

    expect(startOfDay(date)).toEqual(new Date(2024, 4, 17))
    expect(startOfMonth(date)).toEqual(new Date(2024, 4, 1))
  })

  it('adds days across month boundaries', () => {
    expect(addDays(new Date(2024, 0, 31), 1)).toEqual(new Date(2024, 1, 1))
    expect(addDays(new Date(2024, 2, 1), -1)).toEqual(new Date(2024, 1, 29))
  })

  it('adds months while clamping the day to the shorter month', () => {
    expect(addMonths(new Date(2024, 0, 31), 1)).toEqual(new Date(2024, 1, 29))
    expect(addMonths(new Date(2023, 0, 31), 1)).toEqual(new Date(2023, 1, 28))
    expect(addMonths(new Date(2024, 11, 15), 1)).toEqual(new Date(2025, 0, 15))
  })

  it('reports the number of days in a month', () => {
    expect(daysInMonth(new Date(2024, 1, 1))).toBe(29)
    expect(daysInMonth(new Date(2023, 1, 1))).toBe(28)
    expect(daysInMonth(new Date(2024, 3, 1))).toBe(30)
  })

  it('compares days and months', () => {
    expect(isSameDay(new Date(2024, 0, 15, 8), new Date(2024, 0, 15, 22))).toBe(true)
    expect(isSameDay(new Date(2024, 0, 15), new Date(2024, 0, 16))).toBe(false)
    expect(isSameMonth(new Date(2024, 0, 15), new Date(2024, 0, 1))).toBe(true)
    expect(isSameMonth(new Date(2024, 0, 15), new Date(2024, 1, 1))).toBe(false)
  })

  it('formats local date keys with zero padding', () => {
    expect(toDateKey(new Date(2024, 0, 5))).toBe('2024-01-05')
    expect(toDateKey(new Date(2024, 11, 31))).toBe('2024-12-31')
  })

  it('builds six weeks starting on Sunday', () => {
    const weeks = buildMonthWeeks(new Date(2024, 0, 1), 0)

    expect(weeks).toHaveLength(6)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(toDateKey(weeks[0][0])).toBe('2023-12-31')
    expect(toDateKey(weeks[5][6])).toBe('2024-02-10')
  })

  it('builds weeks starting on Monday', () => {
    const weeks = buildMonthWeeks(new Date(2024, 0, 1), 1)

    expect(toDateKey(weeks[0][0])).toBe('2024-01-01')
  })

  it('returns localized weekday names rotated by the week start', () => {
    const sundayFirst = getWeekdayNames('en-US', 0)
    const mondayFirst = getWeekdayNames('en-US', 1)

    expect(sundayFirst.map((day) => day.short)).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ])
    expect(mondayFirst[0]).toEqual({ short: 'Mon', full: 'Monday' })
  })
})
