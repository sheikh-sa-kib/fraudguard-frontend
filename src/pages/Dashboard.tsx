import { ArrowRight, Inbox } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink } from '../components/Button'
import { CheckList, CheckListSkeleton } from '../components/CheckList'
import { Composer } from '../components/Composer'
import { NewsIllustration } from '../components/NewsIllustration'
import { PageHeader } from '../components/PageHeader'
import { EmptyState, ErrorState } from '../components/States'
import { useChecks } from '../lib/queries'

export default function Dashboard() {
  const checks = useChecks()
  return (
    <>
      <PageHeader title="Dashboard" />
      <section aria-labelledby="verify" className="grid items-center gap-6 overflow-hidden rounded-panel bg-lavender p-5 sm:p-8 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <h2 id="verify" className="mb-4 text-2xl md:text-[1.75rem]">
            What would you like to verify?
          </h2>
          <Composer compact />
        </div>
        <NewsIllustration className="-my-4 hidden w-full lg:block" />
      </section>

      <section className="mt-10" aria-labelledby="recent">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recent" className="text-2xl">
            Recent checks
          </h2>
          <Link to="/history" className="link flex min-h-11 items-center gap-2">
            View all <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        {checks.isPending && <CheckListSkeleton />}
        {checks.isError && !checks.data && <ErrorState error={checks.error} onRetry={() => void checks.refetch()} />}
        {checks.data &&
          (checks.data.length ? (
            <CheckList checks={checks.data.slice(0, 5)} />
          ) : (
            <EmptyState
              icon={Inbox}
              title="No checks yet"
              action={
                <ButtonLink to="/explore" variant="secondary">
                  See an example report
                </ButtonLink>
              }
            >
              Paste a link above to run your first one. It will appear here while it’s being checked.
            </EmptyState>
          ))}
      </section>
    </>
  )
}
