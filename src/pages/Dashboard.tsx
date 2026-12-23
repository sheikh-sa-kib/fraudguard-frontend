import { ArrowRight, Inbox } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink } from '../components/Button'
import { CheckList } from '../components/CheckList'
import { Composer } from '../components/Composer'
import { NewsIllustration } from '../components/NewsIllustration'
import { PageHeader } from '../components/PageHeader'
import { CheckListSkeleton, Loading } from '../components/Skeletons'
import { EmptyState, ErrorState } from '../components/States'
import { useChecks } from '../lib/queries'
import { t } from '../lib/i18n'

export default function Dashboard() {
  const checks = useChecks()
  return (
    <>
      <PageHeader title={t('Dashboard')} />
      <section aria-labelledby="verify" className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[7fr_3fr]">
        <div className="min-w-0">
          <h2 id="verify" className="mb-5 max-w-2xl text-3xl md:text-4xl">
            {t('What would you like to verify?')}
          </h2>
          <Composer compact />
        </div>
        <NewsIllustration className="-mt-16 hidden w-full lg:block" />
      </section>

      <section className="mt-14" aria-labelledby="recent">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recent" className="text-2xl">
            {t('Recent checks')}
          </h2>
          <Link to="/history" className="link flex min-h-11 items-center gap-2">
            {t('View all')} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        {checks.isPending && <Loading label={t('Loading checks')}><CheckListSkeleton /></Loading>}
        {checks.isError && !checks.data && <ErrorState error={checks.error} onRetry={() => void checks.refetch()} />}
        {checks.data &&
          (checks.data.length ? (
            <CheckList checks={checks.data.slice(0, 5)} />
          ) : (
            <EmptyState
              icon={Inbox}
              title={t('No checks yet')}
              action={
                <ButtonLink to="/explore" variant="secondary">
                  {t('See an example report')}
                </ButtonLink>
              }
            >
              {t('Paste a link above to run your first one. It will appear here while it’s being checked.')}
            </EmptyState>
          ))}
      </section>
    </>
  )
}
