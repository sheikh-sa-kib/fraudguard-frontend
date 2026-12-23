import { CircleCheck, CircleHelp, CircleX, Layers, LoaderCircle, Ban, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { CheckSummary, KnownVerdict, MediaResult, Verdict } from '../lib/types'

interface Style {
  label: string
  icon: LucideIcon
  text: string
  bg: string
  meaning: string
}

export const VERDICTS: Record<KnownVerdict, Style> = {
  verified: { label: 'Verified', icon: CircleCheck, text: 'text-ok', bg: 'bg-ok-bg', meaning: 'Reliable sources support the claim.' },
  misleading: {
    label: 'Misleading',
    icon: TriangleAlert,
    text: 'text-warn',
    bg: 'bg-warn-bg',
    meaning: 'Part of it is true, but missing context changes what it means.',
  },
  false: { label: 'False', icon: CircleX, text: 'text-bad', bg: 'bg-bad-bg', meaning: 'Reliable sources contradict the claim.' },
  unverified: {
    label: 'Unverified',
    icon: CircleHelp,
    text: 'text-unknown',
    bg: 'bg-unknown-bg',
    meaning: 'There isn’t enough evidence to say either way.',
  },
}

/** Filter choices, starting with "no filter". */
export const VERDICT_OPTIONS = [
  { value: '', label: 'Any verdict', icon: Layers },
  ...Object.entries(VERDICTS).map(([value, { label, icon, text }]) => ({ value, label, icon, tone: text })),
]

export const verdictStyle = (verdict: Verdict): Style =>
  Object.hasOwn(VERDICTS, verdict)
    ? VERDICTS[verdict as KnownVerdict]
    : { ...VERDICTS.unverified, label: verdict.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()) }

export const MEDIA_RESULTS: Record<MediaResult, string> = {
  signs_of_ai: 'Signs of AI generation',
  signs_of_editing: 'Signs of editing',
  no_strong_signs: 'No strong signs of AI or editing',
  inconclusive: 'Inconclusive',
  failed: 'Analysis failed',
  not_checked: 'Not checked',
}

const PILL = 'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold whitespace-nowrap'

export function VerdictBadge({ verdict, plain = false }: { verdict: Verdict; plain?: boolean }) {
  const { label, icon: Icon, text, bg } = verdictStyle(verdict)
  return (
    <span className={`${plain ? 'inline-flex items-center gap-1.5 text-sm font-semibold' : `${PILL} ${bg}`} ${text}`}>
      <Icon size={18} aria-hidden />
      {label}
    </span>
  )
}

export function StatusBadge({ check }: { check: CheckSummary }) {
  if (check.status === 'completed' && check.verdict) return <VerdictBadge verdict={check.verdict} />
  if (check.status === 'failed')
    return (
      <span className={`${PILL} border border-line text-body`}>
        <TriangleAlert size={18} aria-hidden /> Couldn’t finish
      </span>
    )
  if (check.status === 'cancelled')
    return (
      <span className={`${PILL} border border-line text-muted`}>
        <Ban size={18} aria-hidden /> Cancelled
      </span>
    )
  return (
    <span className={`${PILL} bg-lavender text-violet`}>
      <LoaderCircle size={18} className="animate-spin" aria-hidden /> Checking
    </span>
  )
}
