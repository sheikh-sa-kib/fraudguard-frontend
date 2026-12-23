import { MAX_CLAIM_LENGTH, UPLOAD_RULES } from '../config'
import type { MediaKind } from './types'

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
  if (!raw.trim()) return 'Paste a link to check.'
  if (!parseLink(raw)) return 'That doesn’t look like a web link. Use an address like https://example.com/story.'
  return null
}

export function textError(raw: string): string | null {
  const length = raw.trim().length
  if (length === 0) return 'Type or paste the claim to check.'
  if (length < 8) return 'Add a little more detail so there is something to check.'
  if (raw.length > MAX_CLAIM_LENGTH) return `Shorten this to ${MAX_CLAIM_LENGTH.toLocaleString()} characters or fewer.`
  return null
}

export function mediaKind(file: Pick<File, 'type'>): MediaKind | null {
  const mime = file.type.split(';')[0]
  return (Object.keys(UPLOAD_RULES) as MediaKind[]).find((kind) => UPLOAD_RULES[kind].mime.includes(mime)) ?? null
}

export function fileError(file: Pick<File, 'type' | 'size' | 'name'>): string | null {
  const kind = mediaKind(file)
  if (!kind) return `${file.name} isn’t a supported file type. Use an image, video, audio file or PDF.`
  if (file.size === 0) return `${file.name} is empty. Choose another file.`
  const { maxMb } = UPLOAD_RULES[kind]
  if (file.size > maxMb * 1024 * 1024) return `${file.name} is larger than ${maxMb} MB. Choose a smaller file.`
  return null
}

export const ACCEPT = Object.values(UPLOAD_RULES).flatMap((rule) => rule.mime).join(',')
