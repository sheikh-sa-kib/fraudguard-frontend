import { bn } from './bn'

export type Language = 'en' | 'bn'

const KEY = 'language'

function initial(): Language {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'bn') return saved
  } catch {
    // Storage can be blocked. The browser's own language decides then.
  }
  return typeof navigator !== 'undefined' && navigator.language?.startsWith('bn') ? 'bn' : 'en'
}

let current = initial()

export const language = () => current

/** Call through useLanguage in components, which also redraws the page. */
export function setLanguage(next: Language) {
  current = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // The choice then lasts until refresh.
  }
}

/** Translates English interface text. Text without a translation is returned as it is. */
export function t(text: string, values: Record<string, string | number> = {}): string {
  const translated = current === 'bn' && Object.hasOwn(bn, text) ? bn[text] : text
  return translated.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

/** For Intl. English keeps the reader's own regional format when their browser is in English. */
export const locale = () => {
  if (current === 'bn') return 'bn-BD'
  return typeof navigator !== 'undefined' && navigator.language?.startsWith('en') ? navigator.language : 'en'
}

/** Marks text a person wrote, so fonts, spacing and screen readers follow its own language. */
export const written = (text: string) => ({
  dir: 'auto' as const,
  lang: /[\u0980-\u09ff]/.test(text) ? 'bn' : current === 'bn' && /[a-z]/i.test(text) ? 'en' : undefined,
})
