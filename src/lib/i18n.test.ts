import { afterEach, expect, it } from 'vitest'
import { bn } from './bn'
import { sampleBn } from './demo/bn'
import { demoApi } from './demo/client'
import { SAMPLES } from './demo/fixtures'
import { NO_FILTERS, filterChecks } from './filters'
import { formatDate, formatNumber } from './format'
import { setLanguage, t, written } from './i18n'
import type { CheckSummary } from './types'

afterEach(() => setLanguage('en'))

const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()

it('keeps every {name} in the Bangla text', () => {
  for (const [english, bangla] of Object.entries(bn)) expect(names(bangla), english).toEqual(names(english))
})

it('has Bangla for every string the interface asks for', () => {
  const files = import.meta.glob('../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const missing = Object.entries(files)
    .filter(([path]) => !path.includes('.test.'))
    .flatMap(([, source]) => [...source.matchAll(/(?:(?<![\w.])t\(|new ApiError\('\w+', )'([^']+)'/g)].map((match) => match[1]))
    .filter((text) => !Object.hasOwn(bn, text))
  expect(missing).toEqual([])
})

it('has Bangla for every sample', () => {
  const missing: string[] = []
  const visit = (value: unknown, key = '') => {
    if (['id', 'url', 'src', 'poster', 'thumbnail', 'filename', 'publishedAt'].includes(key)) return
    if (value && typeof value === 'object') return Object.entries(value).forEach(([name, item]) => visit(item, name))
    if (typeof value === 'string' && /^[A-Z“]/.test(value) && !Object.hasOwn(sampleBn, value)) missing.push(value)
  }
  visit(SAMPLES)
  expect(missing).toEqual([])
})

it('uses Bangla digits, months and samples', async () => {
  setLanguage('bn')
  expect(formatNumber(5000)).toBe('৫,০০০')
  expect(formatDate('2026-12-14T12:00:00')).toMatch(/১৪.*ডিসেম্বর|১৪.*ডিসে/)
  expect(t('{n} checks', { n: formatNumber(8) })).toBe('৮টি যাচাই')
  expect((await demoApi.getReport('tram')).claim).toBe('এই শুক্রবার থেকে ট্রামে চড়া ফ্রি')
})

it('marks the language of what people wrote', () => {
  expect(written('আগামী রবিবার').lang).toBe('bn')
  expect(written('Free trams').lang).toBeUndefined()
  setLanguage('bn')
  expect(written('Free trams').lang).toBe('en')
})

it('finds Bangla text however its letters were typed', () => {
  const check = { title: 'বিদ্যালয় বন্ধ', status: 'completed', checkedAt: new Date().toISOString() } as CheckSummary
  expect(filterChecks([check], { ...NO_FILTERS, query: 'বিদ্যাল\u09df' })).toHaveLength(1)
  expect(filterChecks([check], { ...NO_FILTERS, query: 'বিদ্যাল\u09af\u09bc' })).toHaveLength(1)
})
