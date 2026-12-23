import { CloudOff, FileWarning } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { TypeLabel } from '../components/InputType'
import { MediaPreview } from '../components/MediaPreview'
import { PageHeader } from '../components/PageHeader'
import { ReportSkeleton } from '../components/ReportView'
import { Sheet } from '../components/Sheet'
import { ErrorState } from '../components/States'
import { Timeline } from '../components/Timeline'
import { useToast } from '../components/Toast'
import { useCancelJob, useJob } from '../lib/queries'
import type { Job } from '../lib/types'

const HEADINGS: Record<Job['status'], string> = {
  queued: 'Waiting to start',
  running: 'Verification in progress',
  completed: 'Your report is ready',
  failed: 'We couldn’t finish this check',
  cancelled: 'Check cancelled',
}

export default function CheckProgress() {
  const id = useParams().id!
  const query = useJob(id)
  const cancel = useCancelJob(id)
  const navigate = useNavigate()
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)
  const job = query.data
  const reportId = job?.status === 'completed' ? job.reportId : undefined

  useEffect(() => {
    if (!reportId) return
    const timer = setTimeout(() => void navigate(`/reports/${reportId}`, { replace: true }), 900)
    return () => clearTimeout(timer)
  }, [reportId, navigate])

  if (!job) return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <ReportSkeleton />

  const active = job.stages.find((stage) => stage.state === 'active')
  const analysing = active?.id === 'media' || active?.id === 'extract'
  const running = job.status === 'queued' || job.status === 'running'

  return (
    <>
      <PageHeader
        title={HEADINGS[job.status]}
        actions={
          job.canCancel && (
            <Button variant="ghost" onClick={() => setConfirming(true)}>
              Cancel check
            </Button>
          )
        }
      />
      <p role="status" className="sr-only">
        {active ? `Now: ${active.label}` : HEADINGS[job.status]}
      </p>

      {query.isError && running && (
        <div role="alert" className="mb-6 flex flex-wrap items-center gap-4 rounded-control bg-warn-bg p-4 text-warn">
          <CloudOff size={20} aria-hidden />
          <p className="flex-1">We lost the connection. Your check is still running, so there’s no need to submit it again.</p>
          <Button variant="secondary" onClick={() => void query.refetch()}>
            Reconnect
          </Button>
        </div>
      )}
      {job.status === 'failed' && (
        <div role="alert" className="mb-8 flex flex-wrap items-center gap-4 rounded-panel border border-line bg-surface p-5">
          <FileWarning size={24} className="text-violet" aria-hidden />
          <p className="min-w-52 flex-1">
            {job.error ?? 'Something went wrong while checking this.'} A check that fails says nothing about whether the claim is true.
          </p>
          <ButtonLink to="/checks/new">Start a new check</ButtonLink>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <section aria-label="What you submitted" className="min-w-0">
          {job.media ? (
            <>
              <div className="relative overflow-hidden rounded-panel">
                <MediaPreview asset={job.media} />
                {running && analysing && (
                  <div className="scan-line pointer-events-none absolute inset-0 animate-[scan_1.9s_var(--ease-out)_1_both]" aria-hidden>
                    <div className="h-0.5 bg-[#C9A2FF]" />
                    <div className="h-16 bg-linear-to-b from-[#A974F5]/35 to-transparent" />
                  </div>
                )}
              </div>
              {job.media.filename && <p className="mt-3 font-semibold break-all text-ink">{job.media.filename}</p>}
            </>
          ) : (
            <div className="rounded-panel border border-line p-6">
              <TypeLabel type={job.input.type} />
              <p className="mt-3 text-lg whitespace-pre-wrap wrap-anywhere text-ink" dir="auto">
                {job.input.value}
              </p>
            </div>
          )}
        </section>
        <section aria-label="Progress">
          <Timeline stages={job.stages} />
        </section>
      </div>

      {(running || job.claim) && (
        <section className="mt-8 rounded-panel bg-lavender p-5 sm:p-6">
          <h2 className="text-base font-semibold text-violet">Claim being checked</h2>
          {job.claim ? (
            <p className="mt-1 text-xl font-bold tracking-tight text-ink md:text-2xl" dir="auto">
              {job.claim}
            </p>
          ) : (
            <p className="mt-1">We’ll show the exact claim here once we’ve found it.</p>
          )}
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p>
          {running ? 'You can leave this page. The check keeps running and stays in ' : 'This check stays in '}
          <Link to="/history" className="link">
            History
          </Link>
          .
        </p>
        {reportId ? (
          <ButtonLink to={`/reports/${reportId}`} replace>
            Open report
          </ButtonLink>
        ) : (
          <ButtonLink to="/dashboard" variant="secondary">
            Return to dashboard
          </ButtonLink>
        )}
      </div>

      <Sheet open={confirming && job.canCancel} onClose={() => setConfirming(false)} title="Cancel this check?" placement="center">
        <p>It will stop now and you won’t get a report.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep checking
          </Button>
          <Button
            busy={cancel.isPending}
            onClick={() =>
              cancel.mutate(undefined, {
                onSettled: () => setConfirming(false),
                onError: () => toast({ message: 'Couldn’t cancel the check. Try again.' }),
              })
            }
          >
            Cancel check
          </Button>
        </div>
      </Sheet>
    </>
  )
}
