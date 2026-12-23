import { MotionConfig } from 'motion/react'
import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import type { CheckOption } from './types'

interface Settings {
  reduceMotion: boolean
  defaultChecks: CheckOption[]
  sidebarCollapsed: boolean
}

const KEY = 'settings'
const DEFAULTS: Settings = { reduceMotion: false, defaultChecks: ['claim', 'media'], sidebarCollapsed: false }

function load(): Settings {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>) }
  } catch {
    return DEFAULTS
  }
}

const Context = createContext<{ settings: Settings; update: (patch: Partial<Settings>) => void } | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    document.documentElement.dataset.motion = settings.reduceMotion ? 'reduced' : 'full'
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // Storage can be blocked. Settings then last until refresh.
    }
  }, [settings])

  const update = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))
  return (
    <Context value={{ settings, update }}>
      <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </MotionConfig>
    </Context>
  )
}

export const useSettings = () => use(Context)!
