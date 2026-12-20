const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DAY_AND_MONTH = /(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/gi
const DAY_MS = 86_400_000

const RELATIVE_DAYS: readonly (readonly [RegExp, number])[] = [
  [/\btoday\b/i, 0],
  [/\btomorrow\b/i, 1],
]

function startOfDay(moment: Date): number {
  return Date.UTC(moment.getUTCFullYear(), moment.getUTCMonth(), moment.getUTCDate())
}

function nextOccurrence(today: Date, month: number, day: number): number {
  const thisYear = Date.UTC(today.getUTCFullYear(), month, day)
  return thisYear >= startOfDay(today) ? thisYear : Date.UTC(today.getUTCFullYear() + 1, month, day)
}

function lastDayOf(days: readonly (string | undefined)[]): number {
  return Number(days.filter(day => Boolean(day)).at(-1))
}

function dayNamedIn(match: RegExpMatchArray, today: Date): number {
  const [first, last, month] = match.slice(1)
  return nextOccurrence(today, MONTHS.indexOf(month.toLowerCase()), lastDayOf([first, last]))
}

function namedDays(text: string, today: Date): number[] {
  return [...text.matchAll(DAY_AND_MONTH)].map(match => dayNamedIn(match, today))
}

function relativeDays(text: string, today: Date): number[] {
  return RELATIVE_DAYS.filter(([word]) => word.test(text)).map(([, days]) => startOfDay(today) + days * DAY_MS)
}

export function latestArrival(text: string, today: Date): string | null {
  const days = [...namedDays(text, today), ...relativeDays(text, today)]
  return days.length === 0 ? null : new Date(Math.max(...days)).toISOString().slice(0, 10)
}
