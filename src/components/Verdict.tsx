import { CircleCheck, CircleHelp, CircleX, Layers, LoaderCircle, Ban, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { CheckSummary, KnownVerdict, MediaResult, Verdict } from '../lib/types'
import { t } from '../lib/i18n'

interface Style {
  label: string
  icon: LucideIcon
  text: string
  /** On a dark photo. */
  light: string
  meaning: string
}

export const VERDICTS: Record<KnownVerdict, Style> = {
  verified: { label: 'Verified', icon: CircleCheck, text: 'text-ok', light: 'text-leaf', meaning: 'Reliable sources support the claim.' },
  misleading: {
    label: 'Misleading',
    icon: TriangleAlert,
    text: 'text-warn', light: 'text-[#ffc65c]',
    meaning: 'Part of it is true, but missing context changes what it means.',
  },
  false: { label: 'False', icon: CircleX, text: 'text-bad', light: 'text-[#ff9c91]', meaning: 'Reliable sources contradict the claim.' },
  unverified: {
    label: 'Unverified',
    icon: CircleHelp,
    text: 'text-unknown', light: 'text-[#cbd5e1]',
    meaning: 'There isn’t enough evidence to say either way.',
  },
}

/** Filter choices, starting with "no filter". */
export const VERDICT_OPTIONS = [
  { value: '', label: 'Any verdict', icon: Layers },
  ...Object.entries(VERDICTS).map(([value, { label, icon, text }]) => ({ value, label, icon, tone: text })),
]

export function verdictStyle(verdict: Verdict): Style {
  const known = Object.hasOwn(VERDICTS, verdict)
  const style = known ? VERDICTS[verdict as KnownVerdict] : VERDICTS.unverified
  return { ...style, label: t(known ? style.label : verdict.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase())) }
}

export const MEDIA_RESULTS: Record<MediaResult, string> = {
  signs_of_ai: 'Signs of AI generation',
  signs_of_editing: 'Signs of editing',
  no_strong_signs: 'No strong signs of AI or editing',
  inconclusive: 'Inconclusive',
  failed: 'Analysis failed',
  not_checked: 'Not checked',
}

const LABEL = 'inline-flex items-center gap-1.5 font-semibold whitespace-nowrap'

export function VerdictBadge({ verdict, onPhoto = false }: { verdict: Verdict; onPhoto?: boolean }) {
  const { label, icon: Icon, text, light } = verdictStyle(verdict)
  return (
    <span className={`${LABEL} ${onPhoto ? light : text}`}>
      <Icon size={18} aria-hidden />
      {label}
    </span>
  )
}

export function StatusBadge({ check }: { check: CheckSummary }) {
  if (check.status === 'completed' && check.verdict) return <VerdictBadge verdict={check.verdict} />
  if (check.status === 'failed')
    return (
      <span className={`${LABEL} text-body`}>
        <TriangleAlert size={18} aria-hidden /> {t('Couldn’t finish')}
      </span>
    )
  if (check.status === 'cancelled')
    return (
      <span className={`${LABEL} text-muted`}>
        <Ban size={18} aria-hidden /> {t('Cancelled')}
      </span>
    )
  return (
    <span className={`${LABEL} text-brand`}>
      <LoaderCircle size={18} className="animate-spin" aria-hidden /> {t('Checking')}
    </span>
  )
}
