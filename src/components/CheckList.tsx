import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, formatRelative } from '../lib/format'
import type { CheckSummary } from '../lib/types'
import { INPUT_TYPES, TypeLabel } from './InputType'
import { Waveform } from './MediaPreview'
import { SaveButton } from './SaveButton'
import { StatusBadge, verdictStyle } from './Verdict'
import { t, written } from '../lib/i18n'

const COLUMNS = 'lg:grid-cols-[minmax(0,1fr)_5.5rem_9.5rem_7rem_2.75rem]'

function Thumbnail({ check }: { check: CheckSummary }) {
  const Icon = INPUT_TYPES[check.inputType].icon
  const box = 'h-14 w-20 shrink-0 sm:h-20 sm:w-34'
  if (check.thumbnail) return <img src={check.thumbnail} alt="" loading="lazy" className={`${box} bg-tint-2 object-cover transition-[filter] duration-300 group-hover:brightness-110`} />
  if (check.inputType === 'audio')
    return (
      <span className={`${box} grid place-items-center bg-night p-2`}>
        <Waveform className="size-full" />
      </span>
    )
  return (
    <span className={`${box} grid place-items-center bg-tint text-brand`}>
      <Icon size={24} aria-hidden />
    </span>
  )
}

/** Table-like rows on wide screens, stacked rows below that. The whole row opens the record. */
export function CheckList({ checks }: { checks: CheckSummary[] }) {
  return (
    <div className="border-b border-ink/15">
      <div className={`hidden gap-4 pb-2.5 text-sm font-medium text-muted lg:grid ${COLUMNS}`} aria-hidden>
        <span>{t('Claim')}</span>
        <span>{t('Type')}</span>
        <span>{t('Result')}</span>
        <span>{t('Checked')}</span>
      </div>
      <ul>
        {checks.map((check) => {
          const done = check.status === 'completed' && check.reportId
          return (
            <li
              key={check.id}
              className={`group relative grid grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-x-4 gap-y-2 border-t border-ink/15 py-4 ${COLUMNS}`}
            >
              <div className="flex min-w-0 items-center gap-4 sm:gap-6">
                <Thumbnail check={check} />
                <div className="min-w-0">
                  <Link
                    to={done ? `/reports/${check.reportId}` : `/checks/${check.jobId}`}
                    {...written(check.title)}
                    className="line-clamp-2 min-w-0 leading-snug font-bold tracking-[-0.01em] wrap-anywhere text-ink underline-offset-4 after:absolute after:inset-0 group-hover:underline sm:text-lg"
                  >
                    {check.title}
                  </Link>
                  {check.verdict && check.found && (
                    <p className={`mt-0.5 line-clamp-2 font-medium max-sm:text-sm ${verdictStyle(check.verdict).text}`} {...written(check.found)}>
                      {check.found}
                    </p>
                  )}
                </div>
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
