import { expect, it } from 'vitest'
import { NO_FILTERS, filterChecks, toDay } from './filters'
import type { CheckSummary } from './types'

const at = (day: number, hour: number) =>
  ({ id: `${day}-${hour}`, title: '', status: 'completed', checkedAt: new Date(2026, 11, day, hour).toISOString() }) as CheckSummary

it('includes the whole of the first and last custom day', () => {
  const checks = [at(4, 23), at(5, 0), at(8, 12), at(10, 23), at(11, 0)]
  const found = filterChecks(checks, { ...NO_FILTERS, days: 'custom', from: '2026-12-05', to: '2026-12-10' })
  expect(found.map(({ id }) => id)).toEqual(['10-23', '8-12', '5-0'])
})

it('writes local days that sort as text', () => {
  expect(toDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})
