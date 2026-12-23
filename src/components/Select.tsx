import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { Popover, placeBy, type Place } from './Popover'
import { t } from '../lib/i18n'

export interface Option {
  value: string
  label: string
  icon?: LucideIcon
  /** Text color class for the icon. */
  tone?: string
}

const ROW = 44
const PADDING = 6

/**
 * Listbox dropdown. Focus stays on the button and the active option is announced through
 * aria-activedescendant.
 */
export function Select({
  label,
  hideLabel = false,
  value,
  options,
  onChange,
  display,
  buttonRef,
}: {
  label: string
  hideLabel?: boolean
  value: string
  options: Option[]
  onChange: (value: string) => void
  /** Text for the button when it should say more than the option does. */
  display?: string
  buttonRef?: RefObject<HTMLButtonElement | null>
}) {
  const id = useId()
  const ownButton = useRef<HTMLButtonElement>(null)
  const button = buttonRef ?? ownButton
  const list = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [place, setPlace] = useState<Place | null>(null)
  const [active, setActive] = useState(0)
  const open = place !== null
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value))
  const selected = options[selectedIndex]
  const Icon = selected.icon

  const show = () => {
    if (!button.current) return
    setActive(selectedIndex)
    setPlace(placeBy(button.current, options.length * ROW + PADDING * 2 + 2))
    // Safari doesn't focus a button when it's clicked, and closing relies on blur.
    button.current.focus({ preventScroll: true })
  }
  const close = () => setPlace(null)
  const choose = (index: number) => {
    onChange(options[index].value)
    close()
  }

  useEffect(() => {
    if (open) list.current?.querySelectorAll('[role=option]')[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const last = options.length - 1
    const typing = Date.now() - typed.current.at < 600

    if (key.length === 1 && (key !== ' ' || typing)) {
      event.preventDefault()
      const text = (typing ? typed.current.text : '') + key.toLowerCase()
      typed.current = { text, at: Date.now() }
      const match = options.findIndex((option) => t(option.label).toLowerCase().startsWith(text))
      if (!open) show()
      if (match >= 0) setActive(match)
      return
    }
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        event.preventDefault()
        show()
      }
      return
    }
    if (key === 'Tab') return choose(active)
    if (key === 'Enter' || key === ' ') choose(active)
    else if (key === 'Escape') close()
    else if (key === 'ArrowDown') setActive(Math.min(active + 1, last))
    else if (key === 'ArrowUp') setActive(Math.max(active - 1, 0))
    else if (key === 'Home') setActive(0)
    else if (key === 'End') setActive(last)
    else return
    event.preventDefault()
  }

  return (
    <div>
      <label id={`${id}-label`} htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1 block text-sm font-semibold text-ink'}>
        {t(label)}
      </label>
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? close() : show())}
        onBlur={close}
        onKeyDown={onKeyDown}
        className={`field flex items-center gap-2 text-left ${open ? 'border-brand! shadow-[0_0_0_3px_var(--color-tint-2)]' : ''} ${value ? 'border-brand! bg-tint! font-semibold' : ''}`}
      >
        {value && Icon && <Icon size={18} className={`shrink-0 ${selected.tone ?? 'text-brand'}`} aria-hidden />}
        <span className="min-w-0 flex-1 truncate">{display ?? t(selected.label)}</span>
        <ChevronDown
          size={18}
          aria-hidden
          className={`shrink-0 transition duration-250 ease-out ${open ? 'rotate-180 text-brand' : 'text-muted'}`}
        />
      </button>

      <AnimatePresence>
        {place && (
          <Popover
            place={place}
            anchor={button}
            panelRef={list}
            onClose={close}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            // Keeps focus on the button while the list is clicked or scrolled.
            onMouseDown={(event) => event.preventDefault()}
            style={{ padding: PADDING }}
          >
            <div className="relative">
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 rounded-[0.625rem] bg-tint transition-transform duration-200 ease-out"
                style={{ height: ROW, transform: `translateY(${active * ROW}px)` }}
              />
              {options.map((option, index) => (
                <motion.div
                  key={option.value}
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === selectedIndex}
                  onPointerMove={() => index !== active && setActive(index)}
                  onClick={() => choose(index)}
                  initial={{ opacity: 0, y: place.up ? 6 : -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: 0.025 * (place.up ? options.length - 1 - index : index) }}
                  style={{ height: ROW }}
                  className={`relative flex cursor-pointer items-center gap-2.5 px-2.5 text-[0.9375rem] select-none ${index === selectedIndex ? 'font-semibold text-brand' : ''}`}
                >
                  {option.icon && <option.icon size={18} className={`shrink-0 ${option.tone ?? 'text-muted'}`} aria-hidden />}
                  <span className="min-w-0 flex-1 truncate">{t(option.label)}</span>
                  {index === selectedIndex && <Check size={18} className="shrink-0 text-brand" aria-hidden />}
                </motion.div>
              ))}
            </div>
          </Popover>
        )}
      </AnimatePresence>
    </div>
  )
}
