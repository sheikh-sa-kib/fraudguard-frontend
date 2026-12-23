import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ReportSkeleton, ReportView } from '../components/ReportView'
import { ErrorState } from '../components/States'
import { useReport } from '../lib/queries'

function ReportPage({ scope, back, label }: { scope: 'private' | 'public'; back: string; label: string }) {
  const report = useReport(useParams().id!, scope)
  if (report.isPending) return <ReportSkeleton />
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

export const PrivateReport = () => <ReportPage scope="private" back="/history" label="History" />

export const PublicReport = () => (
  <div className="page pt-6 pb-16">
    <ReportPage scope="public" back="/explore" label="All fact-checks" />
  </div>
)
