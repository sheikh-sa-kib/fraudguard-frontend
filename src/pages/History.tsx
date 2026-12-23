import { History as HistoryIcon, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Button, ButtonLink } from '../components/Button'
import { CheckList, CheckListSkeleton } from '../components/CheckList'
import { INPUT_TYPES } from '../components/InputType'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { EmptyState, ErrorState } from '../components/States'
import { VERDICTS } from '../components/Verdict'
import { NO_FILTERS, filterChecks, type Filters } from '../lib/filters'
import { useChecks } from '../lib/queries'

const PAGE_SIZE = 6

const SELECTS: { key: Exclude<keyof Filters, 'query'>; label: string; any: string; options: [string, string][] }[] = [
  { key: 'verdict', label: 'Verdict', any: 'Any verdict', options: Object.entries(VERDICTS).map(([id, { label }]) => [id, label]) },
  { key: 'type', label: 'Type', any: 'Any type', options: Object.entries(INPUT_TYPES).map(([id, { label }]) => [id, label]) },
  {
    key: 'status',
    label: 'Status',
    any: 'Any status',
    options: [
      ['running', 'Checking'],
      ['completed', 'Finished'],
      ['failed', 'Couldn’t finish'],
      ['cancelled', 'Cancelled'],
    ],
  },
  {
    key: 'days',
    label: 'Date',
    any: 'Any date',
    options: [
      ['1', 'Last 24 hours'],
      ['7', 'Last 7 days'],
      ['30', 'Last 30 days'],
    ],
  },
]

/** Survives moving to a report and back. Kept out of the URL because searches can be private. */
let remembered = { filters: NO_FILTERS, shown: PAGE_SIZE }

export default function History() {
  const checks = useChecks()
  const [{ filters, shown }, setView] = useState(remembered)
  const [sheet, setSheet] = useState(false)

  const setAll = (next: typeof remembered) => {
    remembered = next
    setView(next)
  }
  const set = (patch: Partial<Filters>) => setAll({ filters: { ...filters, ...patch }, shown: PAGE_SIZE })

  const results = filterChecks(checks.data ?? [], filters)
  const activeCount = SELECTS.filter(({ key }) => filters[key]).length
  const filtering = activeCount > 0 || !!filters.query

  const selects = (prefix: string) =>
    SELECTS.map(({ key, label, any, options }) => (
      <div key={key}>
        <label htmlFor={`${prefix}-${key}`} className="mb-1 block text-sm font-semibold text-ink">
          {label}
        </label>
        <select id={`${prefix}-${key}`} value={filters[key]} onChange={(event) => set({ [key]: event.target.value })} className="field cursor-pointer">
          <option value="">{any}</option>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </div>
    ))

  return (
    <>
      <PageHeader title="History" intro="Every check you’ve run, newest first." />
      <div className="mb-6 grid grid-cols-[1fr_auto] items-end gap-3 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div className="md:col-span-4 lg:col-span-1">
          <label htmlFor="history-search" className="mb-1 block text-sm font-semibold text-ink">
            Search
          </label>
          <div className="relative">
            <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="history-search"
              type="search"
              value={filters.query}
              onChange={(event) => set({ query: event.target.value })}
              placeholder="Search claims"
              className="field pl-10"
            />
          </div>
        </div>
        <Button variant="secondary" className="min-h-12 md:hidden" onClick={() => setSheet(true)}>
          <SlidersHorizontal size={18} aria-hidden /> Filters{activeCount > 0 && ` (${activeCount})`}
        </Button>
        <div className="hidden md:contents">{selects('bar')}</div>
      </div>

      {checks.isPending && <CheckListSkeleton rows={6} />}
      {checks.isError && !checks.data && <ErrorState error={checks.error} onRetry={() => void checks.refetch()} />}
      {checks.data && (
        <>
          <div className="mb-3 flex min-h-11 items-center justify-between gap-4 text-sm">
            <p role="status">
              {results.length} {results.length === 1 ? 'check' : 'checks'}
            </p>
            {filtering && (
              <Button variant="ghost" onClick={() => set(NO_FILTERS)}>
                Clear filters
              </Button>
            )}
          </div>
          {results.length > 0 ? (
            <CheckList checks={results.slice(0, shown)} />
          ) : filtering ? (
            <EmptyState title="No checks match">Try a different word or clear the filters.</EmptyState>
          ) : (
            <EmptyState icon={HistoryIcon} title="No checks yet" action={<ButtonLink to="/checks/new">Start a check</ButtonLink>}>
              Checks you run will be listed here, including ones still in progress.
            </EmptyState>
          )}
          {results.length > shown && (
            <div className="mt-6 text-center">
              <Button variant="secondary" onClick={() => setAll({ filters, shown: shown + PAGE_SIZE })}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters" placement="bottom">
        <div className="space-y-4">{selects('sheet')}</div>
        <Button className="mt-6 w-full" onClick={() => setSheet(false)}>
          Show {results.length} {results.length === 1 ? 'check' : 'checks'}
        </Button>
      </Sheet>
    </>
  )
}
