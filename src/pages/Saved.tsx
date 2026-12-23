import { Bookmark } from 'lucide-react'
import { ButtonLink } from '../components/Button'
import { CheckList } from '../components/CheckList'
import { PageHeader } from '../components/PageHeader'
import { CheckListSkeleton, Loading } from '../components/Skeletons'
import { EmptyState, ErrorState } from '../components/States'
import { useChecks } from '../lib/queries'
import { t } from '../lib/i18n'

export default function Saved() {
  const checks = useChecks()
  // Two checks can lead to the same report, so list each report once.
  const saved = [...new Map(checks.data?.filter((check) => check.saved && check.reportId).map((check) => [check.reportId, check])).values()]
  return (
    <>
      <PageHeader title={t('Saved')} intro={t('Reports you want to come back to.')} />
      {checks.isPending && <Loading label={t('Loading checks')}><CheckListSkeleton rows={3} /></Loading>}
      {checks.isError && !checks.data && <ErrorState error={checks.error} onRetry={() => void checks.refetch()} />}
      {checks.data &&
        (saved.length ? (
          <CheckList checks={saved} />
        ) : (
          <EmptyState
            icon={Bookmark}
            title={t('Nothing saved yet')}
            action={
              <ButtonLink to="/history" variant="secondary">
                {t('Open History')}
              </ButtonLink>
            }
          >
            {t('Use the bookmark on any report to keep it here.')}
          </EmptyState>
        ))}
    </>
  )
}
