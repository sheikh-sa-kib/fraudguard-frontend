import { Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { PublicList } from '../components/PublicChecks'
import { Select } from '../components/Select'
import { Loading, PublicListSkeleton } from '../components/Skeletons'
import { EmptyState, ErrorState } from '../components/States'
import { VERDICT_OPTIONS } from '../components/Verdict'
import { NO_FILTERS, filterChecks } from '../lib/filters'
import { usePublicReports } from '../lib/queries'
import { t } from '../lib/i18n'

export default function Explore() {
  const reports = usePublicReports()
  const [query, setQuery] = useState('')
  const [verdict, setVerdict] = useState('')
  const results = filterChecks(reports.data ?? [], { ...NO_FILTERS, query, verdict })

  return (
    <div className="page pt-9 pb-20">
      <PageHeader title={t('Fact-checks')} intro={t('Reports that have been made public.')} />
      <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            {t('Search fact-checks')}
          </label>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('Search fact-checks')}
            className="field pl-10"
          />
        </div>
        <Select label={t('Verdict')} hideLabel value={verdict} options={VERDICT_OPTIONS} onChange={setVerdict} />
      </div>
      <h2 className="sr-only">{t('Results')}</h2>
      {reports.isPending && <Loading label={t('Loading fact-checks')}><PublicListSkeleton /></Loading>}
      {reports.isError && <ErrorState error={reports.error} onRetry={() => void reports.refetch()} home="/explore" />}
      {reports.data &&
        (results.length ? (
          <PublicList checks={results} />
        ) : (
          <EmptyState
            title={t('No fact-checks match')}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setVerdict('')
                }}
              >
                {t('Clear search')}
              </Button>
            }
          >
            {t('Try a different word or verdict.')}
          </EmptyState>
        ))}
    </div>
  )
}
