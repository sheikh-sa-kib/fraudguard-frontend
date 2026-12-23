import { MAX_CLAIM_LENGTH, UPLOAD_RULES } from '../config'
import { formatNumber } from './format'
import type { MediaKind } from './types'
import { t } from './i18n'

/** Returns a normalized http(s) URL, or null if the text is not a link. */
export function parseLink(raw: string): string | null {
  const value = raw.trim()
  if (!value || /\s/.test(value)) return null
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/:]+\.[^/:]+:\d/.test(value)
  try {
    const url = new URL(hasScheme ? value : `https://${value}`)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!/^[^.].*\.[^.\d][^.]*$/.test(url.hostname)) return null
    if (url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}

export const detectType = (raw: string): 'link' | 'text' => (parseLink(raw) ? 'link' : 'text')

export function linkError(raw: string): string | null {
  if (!raw.trim()) return t('Paste a link to check.')
  if (!parseLink(raw)) return t('That doesn’t look like a web link. Use an address like https://example.com/story.')
  return null
}

export function textError(raw: string): string | null {
  const length = raw.trim().length
  if (length === 0) return t('Type or paste the claim to check.')
  if (length < 8) return t('Add a little more detail so there is something to check.')
  if (raw.length > MAX_CLAIM_LENGTH) return t('Shorten this to {n} characters or fewer.', { n: formatNumber(MAX_CLAIM_LENGTH) })
  return null
}

export function mediaKind(file: Pick<File, 'type'>): MediaKind | null {
  const mime = file.type.split(';')[0]
  return (Object.keys(UPLOAD_RULES) as MediaKind[]).find((kind) => UPLOAD_RULES[kind].mime.includes(mime)) ?? null
}

export function fileError(file: Pick<File, 'type' | 'size' | 'name'>): string | null {
  const kind = mediaKind(file)
  if (!kind) return t('{name} isn’t a supported file type. Use an image, video, audio file or PDF.', { name: file.name })
  if (file.size === 0) return t('{name} is empty. Choose another file.', { name: file.name })
  const { maxMb } = UPLOAD_RULES[kind]
  if (file.size > maxMb * 1024 * 1024) return t('{name} is larger than {size} MB. Choose a smaller file.', { name: file.name, size: formatNumber(maxMb) })
  return null
}

export const ACCEPT = Object.values(UPLOAD_RULES).flatMap((rule) => rule.mime).join(',')
