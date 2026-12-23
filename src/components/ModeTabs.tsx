import { Link2, MessageSquareText, Upload } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { Mode } from '../lib/draft'
import { t } from '../lib/i18n'

const TABS = [
  { id: 'link', label: 'Link', icon: Link2 },
  { id: 'text', label: 'Text', icon: MessageSquareText },
  { id: 'upload', label: 'Upload media', icon: Upload },
] as const

export function ModeTabs({ mode, onChange, children }: { mode: Mode; onChange: (mode: Mode) => void; children: ReactNode }) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: KeyboardEvent) => {
    const current = TABS.findIndex((tab) => tab.id === mode)
    const next = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: TABS.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const index = (next + TABS.length) % TABS.length
    onChange(TABS[index].id)
    list.current?.querySelectorAll<HTMLElement>('[role=tab]')[index].focus()
  }

  return (
    <>
      <div ref={list} role="tablist" aria-label={t('What to check')} onKeyDown={onKeyDown} className="flex border-b border-brand/20">
        {TABS.map(({ id: tab, label, icon: Icon }) => {
          const selected = tab === mode
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${id}-${tab}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab)}
              className={`relative flex min-h-12 items-center gap-2 px-3 font-semibold whitespace-nowrap transition-colors duration-150 sm:px-5 ${selected ? 'text-brand' : 'text-body hover:text-brand'}`}
            >
              <Icon size={19} aria-hidden className="max-[22rem]:hidden" />
              {t(label)}
              {selected && <motion.span layoutId={`${id}-line`} className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-brand" />}
            </button>
          )
        })}
      </div>
      <motion.div
        key={mode}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${mode}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="pt-5"
      >
        {children}
      </motion.div>
    </>
  )
}
