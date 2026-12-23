import { useEffect, useState } from 'react'
import { useNavigation } from 'react-router'

/** The page being opened, once it has taken long enough to need a skeleton. */
export function usePending() {
  const { state, location } = useNavigation()
  const target = state === 'loading' ? location.pathname : undefined
  const [slow, setSlow] = useState<string>()
  useEffect(() => {
    const timer = target ? setTimeout(() => setSlow(target), 150) : undefined
    return () => {
      clearTimeout(timer)
      setSlow(undefined)
    }
  }, [target])
  return target === slow ? target : undefined
}
