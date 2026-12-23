import type { CheckSummary } from './types'

export interface Filters {
  query: string
  verdict: string
  type: string
  status: string
  days: string
}

export const NO_FILTERS: Filters = { query: '', verdict: '', type: '', status: '', days: '' }

const statusGroup = (check: CheckSummary) => (check.status === 'queued' ? 'running' : check.status)

export function filterChecks(checks: CheckSummary[], filters: Filters, now = Date.now()): CheckSummary[] {
  const query = filters.query.trim().toLocaleLowerCase()
  const oldest = filters.days ? now - Number(filters.days) * 86_400_000 : 0
  return checks
    .filter(
      (check) =>
        (!query || check.title.toLocaleLowerCase().includes(query)) &&
        (!filters.verdict || check.verdict === filters.verdict) &&
        (!filters.type || check.inputType === filters.type) &&
        (!filters.status || statusGroup(check) === filters.status) &&
        Date.parse(check.checkedAt) >= oldest,
    )
    .sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))
}
