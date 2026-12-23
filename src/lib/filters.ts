import type { CheckSummary } from './types'

export interface Filters {
  query: string
  verdict: string
  type: string
  status: string
  /** '', a number of days, or 'custom' to use `from` and `to`. */
  days: string
  /** Local calendar days, YYYY-MM-DD, both included. */
  from: string
  to: string
}

export const NO_FILTERS: Filters = { query: '', verdict: '', type: '', status: '', days: '', from: '', to: '' }

const statusGroup = (check: CheckSummary) => (check.status === 'queued' ? 'running' : check.status)

/** The local calendar day of a date, YYYY-MM-DD. These compare correctly as text. */
export const toDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const fromDay = (day: string) => {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

function inDates(check: CheckSummary, { days, from, to }: Filters, now: number) {
  if (!days) return true
  if (days !== 'custom') return Date.parse(check.checkedAt) >= now - Number(days) * 86_400_000
  const day = toDay(new Date(check.checkedAt))
  return day >= from && day <= to
}

/** Bangla letters like য় can be typed as one character or two, with invisible joiners between them. */
const searchable = (text: string) =>
  text
    .normalize('NFC')
    .replace(/[\u200b-\u200d]/g, '')
    .toLocaleLowerCase()

export function filterChecks(checks: CheckSummary[], filters: Filters, now = Date.now()): CheckSummary[] {
  const query = searchable(filters.query.trim())
  return checks
    .filter(
      (check) =>
        (!query || searchable(check.title).includes(query)) &&
        (!filters.verdict || check.verdict === filters.verdict) &&
        (!filters.type || check.inputType === filters.type) &&
        (!filters.status || statusGroup(check) === filters.status) &&
        inDates(check, filters, now),
    )
    .sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))
}
