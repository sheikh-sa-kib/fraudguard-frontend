import { CloudOff, FileWarning } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { TypeLabel } from '../components/InputType'
import { MediaPreview } from '../components/MediaPreview'
import { PageHeader } from '../components/PageHeader'
import { Loading, ProgressSkeleton } from '../components/Skeletons'
import { Sheet } from '../components/Sheet'
import { ErrorState } from '../components/States'
import { Timeline } from '../components/Timeline'
import { useToast } from '../components/Toast'
import { useCancelJob, useJob } from '../lib/queries'
import type { Job } from '../lib/types'
import { t, written } from '../lib/i18n'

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

  if (!job) return query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Loading label={t('Loading')}><ProgressSkeleton /></Loading>

  const active = job.stages.find((stage) => stage.state === 'active')
  const analysing = active?.id === 'media' || active?.id === 'extract'
  const running = job.status === 'queued' || job.status === 'running'

  return (
    <>
      <PageHeader
        title={t(HEADINGS[job.status])}
        actions={
          job.canCancel && (
            <Button variant="ghost" onClick={() => setConfirming(true)}>
              {t('Cancel check')}
            </Button>
          )
        }
      />
      <p role="status" className="sr-only">
        {active ? t('Now: {step}', { step: active.label }) : t(HEADINGS[job.status])}
      </p>

      {query.isError && running && (
        <div role="alert" className="mb-6 flex flex-wrap items-center gap-4 rounded-control bg-warn-bg p-4 text-warn">
          <CloudOff size={20} aria-hidden />
          <p className="flex-1">{t('We lost the connection. Your check is still running, so there’s no need to submit it again.')}</p>
          <Button variant="secondary" onClick={() => void query.refetch()}>
            {t('Reconnect')}
          </Button>
        </div>
      )}
      {job.status === 'failed' && (
        <div role="alert" className="mb-8 flex flex-wrap items-center gap-4 border-y border-ink/15 py-5">
          <FileWarning size={24} className="text-brand" aria-hidden />
          <p className="min-w-52 flex-1">
            {job.error ?? t('Something went wrong while checking this.')} {t('A check that fails says nothing about whether the claim is true.')}
          </p>
          <ButtonLink to="/checks/new">{t('Start a new check')}</ButtonLink>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <section aria-label={t('What you submitted')} className="min-w-0">
          {job.media ? (
            <>
              <div className="relative overflow-hidden">
                <MediaPreview asset={job.media} />
                {running && analysing && (
                  <div className="scan-line pointer-events-none absolute inset-0 animate-[scan_1.9s_var(--ease-out)_1_both]" aria-hidden>
                    <div className="h-0.5 bg-[#5fe0a5]" />
                    <div className="h-16 bg-linear-to-b from-[#5fe0a5]/35 to-transparent" />
                  </div>
                )}
              </div>
              {job.media.filename && <p className="mt-3 font-semibold break-all text-ink">{job.media.filename}</p>}
            </>
          ) : (
            <div className="border-t-2 border-ink pt-5">
              <TypeLabel type={job.input.type} />
              <p className="mt-3 text-2xl leading-snug font-semibold whitespace-pre-wrap wrap-anywhere text-ink" {...written(job.input.value)}>
                {job.input.value}
              </p>
            </div>
          )}
        </section>
        <section aria-label={t('Progress')}>
          <Timeline stages={job.stages} />
        </section>
      </div>

      {(running || job.claim) && (
        <section className="mt-10 border-t border-ink/15 pt-6">
          <h2 className="text-base font-medium text-muted">{t('Claim being checked')}</h2>
          {job.claim ? (
            <p className="mt-1 text-3xl leading-tight font-extrabold tracking-[-0.03em] text-ink md:text-4xl" {...written(job.claim)}>
              {job.claim}
            </p>
          ) : (
            <p className="mt-1">{t('We’ll show the exact claim here once we’ve found it.')}</p>
          )}
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p>
          {running ? t('You can leave this page. The check keeps running and stays in') : t('This check stays in')}{' '}
          <Link to="/history" className="link">
            {t('History')}
          </Link>
          {t('.')}
        </p>
        {reportId ? (
          <ButtonLink to={`/reports/${reportId}`} replace>
            {t('Open report')}
          </ButtonLink>
        ) : (
          <ButtonLink to="/dashboard" variant="secondary">
            {t('Return to dashboard')}
          </ButtonLink>
        )}
      </div>

      <Sheet open={confirming && job.canCancel} onClose={() => setConfirming(false)} title={t('Cancel this check?')} placement="center">
        <p>{t('It will stop now and you won’t get a report.')}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            {t('Keep checking')}
          </Button>
          <Button
            busy={cancel.isPending}
            onClick={() =>
              cancel.mutate(undefined, {
                onSettled: () => setConfirming(false),
                onError: () => toast({ message: t('Couldn’t cancel the check. Try again.') }),
              })
            }
          >
            {t('Cancel check')}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
