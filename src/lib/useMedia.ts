import { useReducedMotion } from 'motion/react'
import { useCallback, useSyncExternalStore } from 'react'
import { useSettings } from './settings'

export function useMedia(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches)
}

/** Room and permission for sections that stay on screen while the page scrolls through them. */
export function usePinned() {
  const roomy = useMedia('(min-width: 60rem) and (min-height: 31rem)')
  return !useStill() && roomy
}

/** True when the device or our own setting asks for less motion. */
export function useStill() {
  const system = useReducedMotion()
  return useSettings().settings.reduceMotion || !!system
}
