import { createContext, use, useState, type ReactNode } from 'react'
import { useSettings } from './settings'
import type { CheckOption } from './types'

export type Mode = 'link' | 'text' | 'upload'

export interface Draft {
  mode: Mode
  link: string
  text: string
  file: File | null
  context: string
  options: CheckOption[]
  sampleId?: string
}

/** Kept in memory only, so private claims and files never reach the URL or browser storage. */
const Context = createContext<{ draft: Draft; update: (patch: Partial<Draft>) => void; clear: () => void } | null>(null)

export function DraftProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings()
  const empty = (): Draft => ({ mode: 'link', link: '', text: '', file: null, context: '', options: settings.defaultChecks })
  const [draft, setDraft] = useState(empty)
  return (
    <Context
      value={{
        draft,
        update: (patch) => setDraft((current) => ({ ...current, ...patch })),
        clear: () => setDraft((current) => ({ ...empty(), mode: current.mode })),
      }}
    >
      {children}
    </Context>
  )
}

export const useDraft = () => use(Context)!
