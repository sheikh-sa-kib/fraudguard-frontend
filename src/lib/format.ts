import { language, locale, t } from './i18n'

const made = new Map<string, unknown>()
/** One formatter per language and use, made when first needed. */
function cached<T>(name: string, make: (locale: string) => T): T {
  const key = `${locale()} ${name}`
  if (!made.has(key)) made.set(key, make(locale()))
  return made.get(key) as T
}

export const dateFormat = (options: Intl.DateTimeFormatOptions) =>
  cached(JSON.stringify(options), (tag) => new Intl.DateTimeFormat(tag, options))

const DATE = { day: 'numeric', month: 'short', year: 'numeric' } as const
const DAY_MONTH = { day: 'numeric', month: 'short' } as const

export const formatDate = (iso: string) => dateFormat(DATE).format(new Date(iso))

export const formatNumber = (value: number) => cached('number', (tag) => new Intl.NumberFormat(tag)).format(value)

/** "Dec 1 – 15", with the year only when it isn't this year. */
export function formatRange(from: Date, to: Date): string {
  const year = new Date().getFullYear()
  return dateFormat(from.getFullYear() === year && to.getFullYear() === year ? DAY_MONTH : DATE).formatRange(from, to)
}

export function formatRelative(iso: string, now = Date.now()): string {
  const relative = cached('relative', (tag) => new Intl.RelativeTimeFormat(tag, { numeric: 'auto' }))
  const minutes = Math.round((new Date(iso).getTime() - now) / 60000)
  if (minutes > -1) return t('Just now')
  if (minutes > -60) return relative.format(minutes, 'minute')
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -60 * 24 * 7) return relative.format(Math.round(minutes / 1440), 'day')
  return formatDate(iso)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return t('{n} B', { n: formatNumber(bytes) })
  if (bytes < 1024 * 1024) return t('{n} KB', { n: formatNumber(Math.round(bytes / 1024)) })
  return t('{n} MB', { n: formatNumber(Math.round((bytes / 1024 / 1024) * 10) / 10) })
}

export function formatDuration(seconds: number): string {
  const total = Math.round(seconds)
  const text = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  return language() === 'bn' ? text.replace(/\d/g, (digit) => formatNumber(Number(digit))) : text
}
