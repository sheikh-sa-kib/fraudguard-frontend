import { Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { PublicCard, PublicGridSkeleton } from '../components/PublicCard'
import { EmptyState, ErrorState } from '../components/States'
import { VERDICTS } from '../components/Verdict'
import { NO_FILTERS, filterChecks } from '../lib/filters'
import { usePublicReports } from '../lib/queries'

export default function Explore() {
  const reports = usePublicReports()
  const [query, setQuery] = useState('')
  const [verdict, setVerdict] = useState('')
  const results = filterChecks(reports.data ?? [], { ...NO_FILTERS, query, verdict })

  return (
    <div className="page pt-9 pb-20">
      <PageHeader title="Fact-checks" intro="Reports that have been made public." />
      <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            Search fact-checks
          </label>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search fact-checks"
            className="field pl-10"
          />
        </div>
        <div>
          <label htmlFor="explore-verdict" className="sr-only">
            Verdict
          </label>
          <select id="explore-verdict" value={verdict} onChange={(event) => setVerdict(event.target.value)} className="field cursor-pointer">
            <option value="">Any verdict</option>
            {Object.entries(VERDICTS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <h2 className="sr-only">Results</h2>
      {reports.isPending && <PublicGridSkeleton />}
      {reports.isError && <ErrorState error={reports.error} onRetry={() => void reports.refetch()} home="/explore" />}
      {reports.data &&
        (results.length ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((check) => (
              <PublicCard key={check.id} check={check} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No fact-checks match"
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setVerdict('')
                }}
              >
                Clear search
              </Button>
            }
          >
            Try a different word or verdict.
          </EmptyState>
        ))}
    </div>
  )
}
