import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, formatRelative } from '../lib/format'
import type { CheckSummary } from '../lib/types'
import { INPUT_TYPES, TypeLabel } from './InputType'
import { Waveform } from './MediaPreview'
import { SaveButton } from './SaveButton'
import { StatusBadge } from './Verdict'

const COLUMNS = 'lg:grid-cols-[minmax(0,1fr)_5.5rem_9.5rem_7rem_2.75rem]'

function Thumbnail({ check }: { check: CheckSummary }) {
  const Icon = INPUT_TYPES[check.inputType].icon
  const box = 'h-14 w-20 shrink-0 rounded-control sm:h-16 sm:w-28'
  if (check.thumbnail) return <img src={check.thumbnail} alt="" loading="lazy" className={`${box} object-cover`} />
  if (check.inputType === 'audio')
    return (
      <span className={`${box} grid place-items-center bg-aubergine p-2`}>
        <Waveform className="size-full" />
      </span>
    )
  return (
    <span className={`${box} grid place-items-center bg-lavender text-violet`}>
      <Icon size={24} aria-hidden />
    </span>
  )
}

/** Table-like rows on wide screens, stacked rows below that. The whole row opens the record. */
export function CheckList({ checks }: { checks: CheckSummary[] }) {
  return (
    <div className="overflow-hidden rounded-panel border border-line">
      <div className={`hidden gap-4 border-b border-line bg-surface px-4 py-3 text-sm font-semibold text-body lg:grid ${COLUMNS}`} aria-hidden>
        <span>Claim</span>
        <span>Type</span>
        <span>Result</span>
        <span>Checked</span>
      </div>
      <ul className="divide-y divide-line">
        {checks.map((check) => {
          const done = check.status === 'completed' && check.reportId
          return (
            <li
              key={check.id}
              className={`group relative grid grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors duration-150 hover:bg-surface ${COLUMNS}`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <Thumbnail check={check} />
                <Link
                  to={done ? `/reports/${check.reportId}` : `/checks/${check.jobId}`}
                  dir="auto"
                  className="line-clamp-2 min-w-0 leading-snug font-semibold wrap-anywhere text-ink after:absolute after:inset-0 group-hover:text-violet"
                >
                  {check.title}
                </Link>
              </div>
              <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm lg:contents lg:text-base">
                <span className="max-lg:order-2">
                  <TypeLabel type={check.inputType} />
                </span>
                <span className="max-lg:order-1">
                  <StatusBadge check={check} />
                </span>
                <time dateTime={check.checkedAt} title={formatDate(check.checkedAt)} className="text-sm text-muted max-lg:order-3">
                  {formatRelative(check.checkedAt)}
                </time>
              </div>
              <div className="max-lg:col-start-2 max-lg:row-start-1">
                {done ? (
                  <SaveButton reportId={check.reportId!} saved={check.saved} title={check.title} />
                ) : (
                  <ChevronRight size={20} className="mx-auto text-muted" aria-hidden />
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function CheckListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" className="divide-y divide-line rounded-panel border border-line">
      <span className="sr-only">Loading checks</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <div className="skeleton h-16 w-28" />
          <div className="skeleton h-5 flex-1" />
          <div className="skeleton h-7 w-24" />
        </div>
      ))}
    </div>
  )
}
