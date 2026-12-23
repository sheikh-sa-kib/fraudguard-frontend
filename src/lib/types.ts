export type InputType = 'link' | 'text' | 'image' | 'video' | 'audio' | 'pdf'
export type MediaKind = Exclude<InputType, 'link' | 'text'>
export type CheckOption = 'claim' | 'media'

export type KnownVerdict = 'verified' | 'misleading' | 'false' | 'unverified'
/** The backend may add labels. The UI shows unknown ones in a neutral style. */
export type Verdict = KnownVerdict | (string & {})

export type MediaResult =
  | 'signs_of_ai'
  | 'signs_of_editing'
  | 'no_strong_signs'
  | 'inconclusive'
  | 'failed'
  | 'not_checked'

export type JobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
export type StageState = 'queued' | 'active' | 'complete' | 'failed' | 'cancelled'

export interface SubmittedInput {
  type: InputType
  /** The URL, the typed text, or the filename. */
  value: string
  context?: string
}

export interface CheckRequest {
  type: InputType
  value: string
  file?: File
  context?: string
  options: CheckOption[]
  /** Set only when the user explicitly runs a labeled sample. Never sent to a live API. */
  sampleId?: string
}

export interface Stage {
  id: string
  label: string
  detail: string
  state: StageState
}

export interface MediaAsset {
  kind: MediaKind
  src?: string
  poster?: string
  alt: string
  filename?: string
  transcript?: string
}

export interface Job {
  id: string
  status: JobStatus
  input: SubmittedInput
  claim?: string
  media?: MediaAsset
  stages: Stage[]
  reportId?: string
  error?: string
  canCancel: boolean
}

export interface CheckSummary {
  id: string
  jobId: string
  reportId?: string
  title: string
  inputType: InputType
  status: JobStatus
  verdict?: Verdict
  /** What the evidence shows, in one short line. Optional: the verdict stands alone without it. */
  found?: string
  checkedAt: string
  thumbnail?: string
  thumbnailAlt?: string
  saved: boolean
  isPublic: boolean
}

export interface Source {
  id: string
  title: string
  publisher: string
  publishedAt?: string
  /** Absent when the original can no longer be opened. */
  url?: string
  stance: 'supports' | 'disputes' | 'context'
  note: string
}

/** Text with citations. Numbers are 1-based positions in Report.sources. */
export interface CitedText {
  text: string
  cites?: number[]
}

export interface ClaimFinding {
  id: string
  claim: string
  verdict: Verdict
  explanation: CitedText
}

export interface MediaAssessment {
  result: MediaResult
  summary: string
  signals: { label: string; finding: string }[]
}

export interface Report {
  id: string
  claim: string
  input: SubmittedInput
  checkedAt: string
  verdict: Verdict
  /** Same line as CheckSummary.found. */
  found?: string
  summary: string
  correction?: CitedText[]
  /** Shown instead of a correction when the evidence is too thin. */
  notEstablished?: string
  findings: ClaimFinding[]
  media?: MediaAsset
  mediaAssessment?: MediaAssessment
  sources: Source[]
  method: { steps: string[]; limitations: string[] }
  saved: boolean
  isPublic: boolean
}
