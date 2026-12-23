import { ApiError, type Api } from '../contract'
import type { CheckSummary, Job, Report, Stage } from '../types'
import { localize, sampleBn } from './bn'
import { SAMPLES, TRAM_CLAIM, findSample, type Sample } from './fixtures'

export const STAGE_MS = 2200
const LATENCY_MS = 250
const RUNS_KEY = 'demo.runs'
const SAVED_KEY = 'demo.saved'

interface Run {
  id: string
  sampleId: string
  startedAt: number
  cancelledAt?: number
}

/** Only sample ids and timestamps are stored, never anything a person typed or uploaded. */
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '') as T
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be blocked. The demo then forgets state on refresh.
  }
}

const sessionStart = Date.now()
const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
const runs = () => read<Run[]>(RUNS_KEY, [])
const savedIds = () => read<string[]>(SAVED_KEY, ['tram'])
const seededAt = (sample: Sample) => new Date(sessionStart - sample.ageMinutes * 60000).toISOString()

function stageLabels(sample: Sample): Omit<Stage, 'state'>[] {
  const { inputType } = sample
  const extract: Record<string, string> = {
    video: 'Separating speech, on-screen text and frames.',
    audio: 'Turning speech into text.',
    image: 'Reading the image and any text in it.',
    pdf: 'Reading the text of the document.',
    link: 'Opening the page and reading its text.',
    text: 'Preparing the text you entered.',
  }
  return [
    { id: 'extract', label: 'Read the content', detail: extract[inputType] },
    { id: 'claim', label: 'Identify the claim', detail: 'Finding the statement that can be checked.' },
    { id: 'sources', label: 'Compare sources', detail: 'Looking at official pages and dated news coverage.' },
    ...(sample.hasMedia
      ? [{ id: 'media', label: 'Check the media', detail: 'Looking for signs of editing or AI generation.' }]
      : []),
    { id: 'report', label: 'Prepare the report', detail: 'Writing up the findings with their sources.' },
  ]
}

export function buildJob(run: Run, now = Date.now()): Job {
  const sample = findSample(run.sampleId)!
  const labels = stageLabels(sample)
  const step = Math.floor(((run.cancelledAt ?? now) - run.startedAt) / STAGE_MS)
  const failed = !run.cancelledAt && !!sample.failure && step >= 1
  const done = !sample.failure && step >= labels.length
  const cancelled = !!run.cancelledAt && !done

  const stages = labels.map((label, index): Stage => {
    if (failed) return { ...label, state: index === 0 ? 'failed' : 'cancelled' }
    if (index < step) return { ...label, state: 'complete' }
    if (cancelled) return { ...label, state: 'cancelled' }
    return { ...label, state: index === step ? 'active' : 'queued' }
  })
  const status = failed ? 'failed' : done ? 'completed' : cancelled ? 'cancelled' : 'running'
  return localize({
    id: run.id,
    status,
    input: sample.input,
    claim: !failed && step >= 2 ? (sample.input.context ?? sample.report?.claim) : undefined,
    media: sample.report?.media,
    stages,
    reportId: done ? sample.report?.id : undefined,
    error: failed ? sample.failure : undefined,
    canCancel: status === 'running',
  } satisfies Job)
}

function toReport(sample: Sample): Report {
  return { ...localize(sample.report!), checkedAt: seededAt(sample), saved: savedIds().includes(sample.id) }
}

function summarize(sample: Sample): CheckSummary {
  return {
    id: sample.id,
    jobId: `seed-${sample.id}`,
    reportId: sample.report?.id,
    title: localize(sample.report?.claim ?? sample.input.value),
    inputType: sample.inputType,
    status: sample.status,
    verdict: sample.report?.verdict,
    found: localize(sample.report?.found),
    checkedAt: seededAt(sample),
    thumbnail: sample.thumbnail,
    thumbnailAlt: localize(sample.thumbnailAlt),
    saved: savedIds().includes(sample.id),
    isPublic: sample.report?.isPublic ?? false,
  }
}

function findRun(id: string): Run {
  const seeded = id.startsWith('seed-') && findSample(id.slice(5))
  if (seeded) return { id, sampleId: seeded.id, startedAt: 0 }
  const run = runs().find((item) => item.id === id)
  if (!run || !findSample(run.sampleId)) throw new ApiError('not_found', 'We couldn’t find that check.')
  return run
}

export const demoApi: Api = {
  async startCheck(request) {
    await wait()
    const sample = request.sampleId ? findSample(request.sampleId) : undefined
    const untouched = sample?.id !== 'tram' || [TRAM_CLAIM, sampleBn[TRAM_CLAIM]].includes((request.context ?? '').trim())
    if (!sample || !untouched) {
      throw new ApiError('demo_only', 'Live checking isn’t connected yet, so we can’t check your own content.')
    }
    const run: Run = { id: crypto.randomUUID(), sampleId: sample.id, startedAt: Date.now() }
    write(RUNS_KEY, [run, ...runs()].slice(0, 20))
    return buildJob(run)
  },
  async getJob(id) {
    await wait()
    return buildJob(findRun(id))
  },
  async cancelJob(id) {
    await wait()
    const run = findRun(id)
    if (buildJob(run).canCancel) {
      run.cancelledAt = Date.now()
      write(RUNS_KEY, runs().map((item) => (item.id === id ? run : item)))
    }
    return buildJob(run)
  },
  async listChecks() {
    await wait()
    const started = runs().map((run): CheckSummary => {
      const job = buildJob(run)
      const sample = findSample(run.sampleId)!
      return {
        ...summarize(sample),
        id: run.id,
        jobId: run.id,
        reportId: job.reportId,
        verdict: job.reportId ? sample.report?.verdict : undefined,
        found: job.reportId ? localize(sample.report?.found) : undefined,
        status: job.status,
        checkedAt: new Date(run.startedAt).toISOString(),
      }
    })
    return [...started, ...SAMPLES.map(summarize)]
  },
  async getReport(id) {
    await wait()
    const sample = findSample(id)
    if (!sample?.report) throw new ApiError('not_found', 'We couldn’t find that report.')
    return toReport(sample)
  },
  async setSaved(id, saved) {
    await wait()
    const rest = savedIds().filter((item) => item !== id)
    write(SAVED_KEY, saved ? [id, ...rest] : rest)
  },
  async listPublic() {
    await wait()
    return SAMPLES.filter((sample) => sample.report?.isPublic).map(summarize)
  },
  async getPublicReport(id) {
    await wait()
    const sample = findSample(id)
    if (!sample?.report) throw new ApiError('not_found', 'We couldn’t find that report.')
    if (!sample.report.isPublic) throw new ApiError('forbidden', 'This report is private.')
    return toReport(sample)
  },
}

export function resetDemo() {
  localStorage.removeItem(RUNS_KEY)
  localStorage.removeItem(SAVED_KEY)
}
