import { AnimatePresence, motion } from 'motion/react'
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react'

interface ToastContent {
  message: string
  action?: { label: string; run: () => void }
}

const Context = createContext<(toast: ToastContent | null) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastContent & { id: number }) | null>(null)
  const [paused, setPaused] = useState(false)
  const show = useCallback((content: ToastContent | null) => setToast(content && { ...content, id: Date.now() }), [])

  useEffect(() => {
    if (!toast || paused) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast, paused])

  return (
    <Context value={show}>
      {children}
      <div
        role="status"
        className="no-print pointer-events-none fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex justify-center"
      >
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              className="on-dark pointer-events-auto flex min-h-12 items-center gap-4 rounded-control bg-ink py-1 pr-2 pl-4 text-sm font-medium text-white shadow-lg"
            >
              {toast.message}
              {toast.action && (
                <button
                  type="button"
                  className="min-h-10 rounded-lg px-3 font-semibold text-lilac hover:bg-white/10"
                  onClick={() => {
                    setToast(null)
                    setPaused(false)
                    toast.action?.run()
                  }}
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Context>
  )
}

export const useToast = () => use(Context)
