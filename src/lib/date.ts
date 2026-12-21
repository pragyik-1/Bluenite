export type WeekStartsOn = 0 | 1

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

export function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  const day = Math.min(date.getDate(), daysInMonth(target))
  return new Date(target.getFullYear(), target.getMonth(), day)
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Builds six consecutive weeks (42 days) covering the given month, starting on
 * Sunday (0) or Monday (1). Dates outside the month are included so the grid
 * keeps a stable size and keyboard navigation can cross month boundaries.
 */
export function buildMonthWeeks(viewMonth: Date, weekStartsOn: WeekStartsOn): Date[][] {
  const first = startOfMonth(viewMonth)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const start = addDays(first, -offset)

  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
  )
}

export function getWeekdayNames(
  locale: string | undefined,
  weekStartsOn: WeekStartsOn,
): { short: string; full: string }[] {
  const shortFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const fullFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  // 2024-01-07 is a Sunday, giving a stable reference week for name lookup.
  const sunday = new Date(2024, 0, 7)

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(sunday, weekStartsOn + index)
    return { short: shortFormatter.format(date), full: fullFormatter.format(date) }
  })
}
