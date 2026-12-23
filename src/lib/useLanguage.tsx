import { useQueryClient } from '@tanstack/react-query'
import { createContext, use, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { language, setLanguage, type Language } from './i18n'

/** `shown` is the language on the page. `chosen` is ahead of it while the new text loads. */
const Context = createContext<{ shown: Language; chosen: Language; change: (next: Language) => void } | null>(null)

/** How long the page waits for text from the server before it switches anyway. */
const PATIENCE_MS = 700

const calm = () => document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches

export function LanguageProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient()
  const [shown, setShown] = useState(language)
  const [chosen, setChosen] = useState(shown)
  const latest = useRef(chosen)

  useEffect(() => {
    document.documentElement.lang = shown
  }, [shown])

  const change = async (next: Language) => {
    if (next === latest.current) return
    latest.current = next
    setChosen(next)
    setLanguage(next)

    // Query keys end with the language. Fetching first means the page fades once, straight to the finished text.
    const loading = client
      .getQueryCache()
      .findAll({ type: 'active' })
      .map(({ queryKey, options }) =>
        client.prefetchQuery({ queryKey: [...queryKey.slice(0, -1), next], queryFn: options.queryFn, retry: false, staleTime: 5000 }),
      )
    await Promise.race([Promise.all(loading), new Promise((resolve) => setTimeout(resolve, PATIENCE_MS))])
    if (latest.current !== next) return

    const show = () => {
      document.documentElement.lang = next
      flushSync(() => setShown(next))
    }
    if (calm() || !document.startViewTransition) return show()
    // A quick second switch skips this one, which isn't an error.
    document.startViewTransition(show).ready.catch(() => {})
  }

  return <Context value={{ shown, chosen, change: (next) => void change(next) }}>{children}</Context>
}

export const useLanguage = () => use(Context)!

/** Redraws a page when the language changes, without losing its state. Every route needs it. */
export function localized(Component: ComponentType) {
  return function Localized() {
    useLanguage()
    return <Component />
  }
}

/** Holds a translated message, and drops it when the language changes. */
export function useMessage() {
  const [message, setMessage] = useState<{ text: string; language: Language } | null>(null)
  return [
    message?.language === language() ? message.text : null,
    (text: string | null) => setMessage(text === null ? null : { text, language: language() }),
  ] as const
}
