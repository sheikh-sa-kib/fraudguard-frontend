import { Link } from 'react-router'
import { formatDate } from '../lib/format'
import { written } from '../lib/i18n'
import type { CheckSummary } from '../lib/types'
import { Claim } from './Claim'
import { INPUT_TYPES } from './InputType'
import { DriftPhoto, Rise } from './Scroll'
import { STRIP } from './stages'
import { VerdictBadge, verdictStyle } from './Verdict'

/** Three photos edge to edge. The one you point at opens up, the others give way. */
export function PhotoStrip({ checks }: { checks: CheckSummary[] }) {
  return (
    <div className={`on-dark flex flex-col bg-night lg:flex-row ${STRIP}`}>
      {checks.map((check) => (
        <article
          key={check.id}
          className="group relative min-w-0 overflow-hidden max-lg:h-88 lg:flex-1 lg:transition-[flex-grow] lg:duration-700 lg:ease-[cubic-bezier(0.65,0,0.35,1)] lg:focus-within:grow-[1.6] lg:hover:grow-[1.6]"
        >
          {/* Wider than the frame at its widest, so opening it uncovers more photo and never rescales it. */}
          <div className="absolute inset-y-0 left-1/2 w-full -translate-x-1/2 lg:w-[46vw]">
            <DriftPhoto src={check.thumbnail!} alt={check.thumbnailAlt ?? ''} />
          </div>
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 via-45% to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:px-(--page) sm:pb-9 lg:w-[33.3vw] lg:px-9">
            <h3 className="min-h-[2lh] content-end text-2xl text-white xl:text-3xl">
              <Link to={`/explore/${check.reportId}`} className="outline-none after:absolute after:inset-0 focus-visible:after:outline-3 focus-visible:after:-outline-offset-6 focus-visible:after:outline-white">
                <Claim verdict={check.verdict} light>
                  {check.title}
                </Claim>
              </Link>
            </h3>
            {check.found && (
              <p className="mt-2 text-lg leading-snug" {...written(check.found)}>
                {check.found}
              </p>
            )}
            <p className="mt-3 flex items-center gap-5">
              {check.verdict && <VerdictBadge verdict={check.verdict} onPhoto />}
              <time dateTime={check.checkedAt} className="text-sm text-white/85">
                {formatDate(check.checkedAt)}
              </time>
            </p>
          </div>
        </article>
      ))}
    </div>
  )
}

/** The full list: large claims between thin rules. */
export function PublicList({ checks }: { checks: CheckSummary[] }) {
  return (
    <ul className="border-b border-ink/15">
      {checks.map((check) => {
        const Icon = INPUT_TYPES[check.inputType].icon
        return (
          <li key={check.id} className="group relative border-t border-ink/15">
            <Rise className="grid items-center gap-x-10 gap-y-4 py-6 md:grid-cols-[minmax(0,1fr)_clamp(15rem,26vw,28rem)] md:py-8">
              <div className="min-w-0 transition-transform duration-500 ease-out group-hover:translate-x-2 max-md:order-2">
                <h3 className="text-2xl md:text-4xl">
                  <Link to={`/explore/${check.reportId}`} className="after:absolute after:inset-0">
                    <Claim verdict={check.verdict}>{check.title}</Claim>
                  </Link>
                </h3>
                {check.verdict && check.found && (
                  <p className={`mt-3 text-lg font-semibold md:text-xl ${verdictStyle(check.verdict).text}`} {...written(check.found)}>
                    {check.found}
                  </p>
                )}
                <p className="mt-3 flex items-center gap-5 text-body">
                  {check.verdict && <VerdictBadge verdict={check.verdict} />}
                  <time dateTime={check.checkedAt} className="text-sm text-muted">
                    {formatDate(check.checkedAt)}
                  </time>
                </p>
              </div>
              <div className="aspect-[16/9] overflow-hidden bg-tint-2">
                {check.thumbnail ? (
                  <DriftPhoto src={check.thumbnail} alt={check.thumbnailAlt ?? ''} className="transition-[scale] duration-700 ease-out group-hover:scale-105" />
                ) : (
                  <div className="grid size-full place-items-center text-muted">
                    <Icon size={56} strokeWidth={1.5} aria-hidden />
                  </div>
                )}
              </div>
            </Rise>
          </li>
        )
      })}
    </ul>
  )
}
