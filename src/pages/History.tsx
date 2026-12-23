import { Ban, CircleCheck, Clock, History as HistoryIcon, Layers, Search, SlidersHorizontal, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Button, ButtonLink } from '../components/Button'
import { CheckList, CheckListSkeleton } from '../components/CheckList'
import { INPUT_TYPES } from '../components/InputType'
import { DateFilter } from '../components/DateFilter'
import { PageHeader } from '../components/PageHeader'
import { Select, type Option } from '../components/Select'
import { Sheet } from '../components/Sheet'
import { EmptyState, ErrorState } from '../components/States'
import { VERDICT_OPTIONS } from '../components/Verdict'
import { NO_FILTERS, filterChecks, type Filters } from '../lib/filters'
import { useChecks } from '../lib/queries'

const PAGE_SIZE = 6

const SELECTS: { key: 'verdict' | 'type' | 'status'; label: string; options: Option[] }[] = [
  { key: 'verdict', label: 'Verdict', options: VERDICT_OPTIONS },
  {
    key: 'type',
    label: 'Type',
    options: [
      { value: '', label: 'Any type', icon: Layers },
      ...Object.entries(INPUT_TYPES).map(([value, { label, icon }]) => ({ value, label, icon })),
    ],
  },
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: '', label: 'Any status', icon: Layers },
      { value: 'running', label: 'Checking', icon: Clock },
      { value: 'completed', label: 'Finished', icon: CircleCheck },
      { value: 'failed', label: 'Couldn’t finish', icon: TriangleAlert },
      { value: 'cancelled', label: 'Cancelled', icon: Ban },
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
  const activeCount = SELECTS.filter(({ key }) => filters[key]).length + (filters.days ? 1 : 0)
  const filtering = activeCount > 0 || !!filters.query

  const selects = (
    <>
      {SELECTS.map(({ key, label, options }) => (
        <Select key={key} label={label} value={filters[key]} options={options} onChange={(value) => set({ [key]: value })} />
      ))}
      <DateFilter value={filters} onChange={set} />
    </>
  )

  return (
    <>
      <PageHeader title="History" intro="Every check you’ve run, newest first." />
      {/* Sized by the space beside the sidebar, which can be open or collapsed. */}
      <div className="@container mb-6">
        <div className="grid grid-cols-[1fr_auto] items-end gap-3 md:grid-cols-2 @[50rem]:grid-cols-4 @[62rem]:grid-cols-[1.1fr_repeat(4,1fr)]">
          <div className="md:col-span-2 @[50rem]:col-span-4 @[62rem]:col-span-1">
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
          <div className="hidden md:contents">{selects}</div>
        </div>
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
        <div className="space-y-4">{selects}</div>
        <Button className="mt-6 w-full" onClick={() => setSheet(false)}>
          Show {results.length} {results.length === 1 ? 'check' : 'checks'}
        </Button>
      </Sheet>
    </>
  )
}
