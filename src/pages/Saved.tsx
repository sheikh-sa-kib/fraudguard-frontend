import { Bookmark } from 'lucide-react'
import { ButtonLink } from '../components/Button'
import { CheckList, CheckListSkeleton } from '../components/CheckList'
import { PageHeader } from '../components/PageHeader'
import { EmptyState, ErrorState } from '../components/States'
import { useChecks } from '../lib/queries'

export default function Saved() {
  const checks = useChecks()
  // Two checks can lead to the same report, so list each report once.
  const saved = [...new Map(checks.data?.filter((check) => check.saved && check.reportId).map((check) => [check.reportId, check])).values()]
  return (
    <>
      <PageHeader title="Saved" intro="Reports you want to come back to." />
      {checks.isPending && <CheckListSkeleton rows={3} />}
      {checks.isError && !checks.data && <ErrorState error={checks.error} onRetry={() => void checks.refetch()} />}
      {checks.data &&
        (saved.length ? (
          <CheckList checks={saved} />
        ) : (
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            action={
              <ButtonLink to="/history" variant="secondary">
                Open History
              </ButtonLink>
            }
          >
            Use the bookmark on any report to keep it here.
          </EmptyState>
        ))}
    </>
  )
}
