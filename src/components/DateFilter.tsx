import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { fromDay, toDay, type Filters } from '../lib/filters'
import { formatRange } from '../lib/format'
import { Button } from './Button'
import { Popover, placeBy, type Place } from './Popover'
import { Select } from './Select'

type Dates = Pick<Filters, 'days' | 'from' | 'to'>

const OPTIONS = [
  { value: '', label: 'Any date' },
  { value: '1', label: 'Last 24 hours' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom dates' },
]

const CALENDAR = { width: 320, height: 398 }

export function DateFilter({ value, onChange }: { value: Dates; onChange: (dates: Dates) => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState<Place | null>(null)
  const close = () => setPlace(null)
  const finish = () => {
    close()
    button.current?.focus({ preventScroll: true })
  }

  return (
    <div>
      <Select
        label="Date"
        value={value.days}
        options={OPTIONS}
        display={value.days === 'custom' ? formatRange(fromDay(value.from), fromDay(value.to)) : undefined}
        buttonRef={button}
        onChange={(days) => {
          if (days !== 'custom') onChange({ days, from: '', to: '' })
          else if (button.current) setPlace(placeBy(button.current, CALENDAR.height, CALENDAR.width, 'cover'))
        }}
      />
      <AnimatePresence>
        {place && (
          <Popover
            place={place}
            anchor={button}
            panelRef={panel}
            onClose={close}
            role="dialog"
            aria-label="Choose dates"
            tabIndex={-1}
            // Checked a moment later, because focus passes through nothing when the month changes.
            onBlur={() => setTimeout(() => panel.current && !panel.current.contains(document.activeElement) && close())}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              finish()
            }}
            className="p-3 outline-none"
          >
            <Calendar
              from={value.from}
              to={value.to}
              onCancel={finish}
              onApply={(from, to) => {
                onChange({ days: 'custom', from, to })
                finish()
              }}
            />
          </Popover>
        )}
      </AnimatePresence>
    </div>
  )
}

const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })
const fullDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const weekday = (style: 'narrow' | 'long') =>
  // 4 January 2026 is a Sunday.
  Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(undefined, { weekday: style }).format(new Date(2026, 0, 4 + i)))
const WEEKDAYS = weekday('narrow')
const WEEKDAYS_LONG = weekday('long')

const addDays = (day: string, count: number) => {
  const date = fromDay(day)
  return toDay(new Date(date.getFullYear(), date.getMonth(), date.getDate() + count))
}
/** Same day in another month, or that month's last day if it's shorter. */
const addMonths = (day: string, count: number) => {
  const date = fromDay(day)
  const last = new Date(date.getFullYear(), date.getMonth() + count + 1, 0)
  return toDay(new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate())))
}

function Calendar({ from, to, onApply, onCancel }: { from: string; to: string; onApply: (from: string, to: string) => void; onCancel: () => void }) {
  const [today] = useState(() => toDay(new Date()))
  const [start, setStart] = useState(from)
  const [end, setEnd] = useState(to)
  const [hover, setHover] = useState('')
  /** The day the keyboard is on. Its month is the one shown. */
  const [cursor, setCursor] = useState(to || today)
  const [direction, setDirection] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(true)

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    grid.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus({ preventScroll: true })
  }, [cursor])

  const go = (day: string, focus: boolean) => {
    const next = day > today ? today : day
    moveFocus.current = focus
    if (next.slice(0, 7) !== cursor.slice(0, 7)) setDirection(next > cursor ? 1 : -1)
    setCursor(next)
  }
  const pick = (day: string) => {
    go(day, true)
    if (!start || end) {
      setStart(day)
      setEnd('')
    } else {
      setStart(day < start ? day : start)
      setEnd(day < start ? start : day)
    }
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const column = fromDay(cursor).getDay()
    const next = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -column),
      End: () => addDays(cursor, 6 - column),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1),
    }[event.key]
    if (!next) return
    event.preventDefault()
    go(next(), true)
  }

  const month = cursor.slice(0, 7)
  const first = fromDay(`${month}-01`)
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = i - first.getDay() + 1
    return date >= 1 && date <= length ? `${month}-${String(date).padStart(2, '0')}` : ''
  })
  const isLatest = month === today.slice(0, 7)

  // While the second date is being chosen, the range follows the pointer.
  const other = end || (start && hover) || start
  const low = other < start ? other : start
  const high = other < start ? start : other

  const arrow = 'grid size-10 place-items-center rounded-control text-violet transition-colors hover:bg-lavender aria-disabled:cursor-not-allowed aria-disabled:text-line aria-disabled:hover:bg-transparent'

  return (
    <>
      <div className="mb-1 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => go(addMonths(cursor, -1), false)} className={arrow}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <p aria-live="polite" className="font-semibold">
          {monthName.format(first)}
        </p>
        <button type="button" aria-label="Next month" aria-disabled={isLatest} onClick={() => !isLatest && go(addMonths(cursor, 1), false)} className={arrow}>
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>

      <div ref={grid} role="grid" aria-label={monthName.format(first)} onKeyDown={onKeyDown} onPointerLeave={() => setHover('')}>
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((name, i) => (
            <span key={i} role="columnheader" aria-label={WEEKDAYS_LONG[i]} className="grid h-7 place-items-center text-xs font-semibold text-muted">
              {name}
            </span>
          ))}
        </div>
        <motion.div key={month} initial={{ opacity: 0, x: direction * 20 }} animate={{ opacity: 1, x: 0 }}>
          {Array.from({ length: 6 }, (_, week) => (
            <div key={week} role="row" className="grid h-10 grid-cols-7 items-center">
              {cells.slice(week * 7, week * 7 + 7).map((day, i) => {
                if (!day) return <span key={i} role="gridcell" />
                const edge = day === low || day === high
                const inside = !!start && day >= low && day <= high && low !== high
                return (
                  <div
                    key={i}
                    role="gridcell"
                    aria-selected={!!start && day >= low && day <= high}
                    className={`${inside ? 'bg-lavender' : ''} ${day === low ? 'rounded-l-full' : ''} ${day === high ? 'rounded-r-full' : ''}`}
                  >
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === cursor ? 0 : -1}
                      disabled={day > today}
                      aria-label={fullDay.format(fromDay(day))}
                      aria-current={day === today ? 'date' : undefined}
                      onClick={() => pick(day)}
                      onPointerEnter={() => setHover(day)}
                      className={`mx-auto grid size-9 place-items-center rounded-full text-sm tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 disabled:text-[#b3a9bd] ${
                        edge ? 'bg-violet font-semibold text-white' : `enabled:hover:bg-lavender-2 ${day === today ? 'font-bold text-violet ring-1 ring-lilac ring-inset' : ''}`
                      }`}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </div>
                )
              })}
            </div>
          ))}
        </motion.div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-3">
        <p role="status" className="min-w-0 pl-1 text-sm">
          {!start ? 'Pick a start date' : end ? formatRange(fromDay(start), fromDay(end)) : 'Pick an end date'}
        </p>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" className="min-h-10 px-3" onClick={onCancel}>
            Cancel
          </Button>
          <Button className="min-h-10 px-4" disabled={!start} onClick={() => onApply(start, end || start)}>
            Apply
          </Button>
        </div>
      </div>
    </>
  )
}
