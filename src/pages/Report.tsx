import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ReportView } from '../components/ReportView'
import { Loading, ReportSkeleton } from '../components/Skeletons'
import { ErrorState } from '../components/States'
import { useReport } from '../lib/queries'
import { t } from '../lib/i18n'

function ReportPage({ scope, back, label }: { scope: 'private' | 'public'; back: string; label: string }) {
  const report = useReport(useParams().id!, scope)
  if (report.isPending) return <Loading label={t('Loading report')}><ReportSkeleton /></Loading>
  if (!report.data)
    return <ErrorState error={report.error} onRetry={() => void report.refetch()} home={scope === 'public' ? '/explore' : '/dashboard'} />
  return (
    <ReportView
      report={report.data}
      canSave={scope === 'private'}
      back={
        <Link to={back} className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden /> {label}
        </Link>
      }
    />
  )
}

export const PrivateReport = () => <ReportPage scope="private" back="/history" label={t('History')} />

export const PublicReport = () => (
  <div className="page pt-6 pb-16">
    <ReportPage scope="public" back="/explore" label={t('All fact-checks')} />
  </div>
)
