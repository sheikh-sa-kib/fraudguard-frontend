import { describe, expect, it } from 'vitest'
import { STAGE_MS, buildJob, demoApi } from './client'
import { SAMPLES } from './fixtures'

const run = (sampleId: string, cancelledAt?: number) => ({ id: 'r', sampleId, startedAt: 0, cancelledAt })

describe('demo jobs', () => {
  it('moves through stages and ends with a report', () => {
    expect(buildJob(run('tram'), 0).stages[0].state).toBe('active')
    expect(buildJob(run('tram'), 0).claim).toBeUndefined()
    expect(buildJob(run('tram'), STAGE_MS * 2).claim).toBeTruthy()
    expect(buildJob(run('tram'), STAGE_MS * 5)).toMatchObject({ status: 'completed', reportId: 'tram', canCancel: false })
  })
  it('skips the media stage for links', () => {
    expect(buildJob(run('eclipse'), 0).stages.map((stage) => stage.id)).not.toContain('media')
  })
  it('fails without a report', () => {
    expect(buildJob(run('blocked'), STAGE_MS * 9)).toMatchObject({ status: 'failed', reportId: undefined })
  })
  it('stays cancelled', () => {
    expect(buildJob(run('tram', STAGE_MS), STAGE_MS * 99)).toMatchObject({ status: 'cancelled', reportId: undefined })
  })
})

describe('honest demo behavior', () => {
  it('never gives a verdict to a person’s own input', async () => {
    await expect(demoApi.startCheck({ type: 'text', value: 'My own claim', options: ['claim'] }, 'k')).rejects.toMatchObject({ kind: 'demo_only' })
    await expect(
      demoApi.startCheck({ type: 'video', value: 'x', context: 'A different claim', options: ['claim'], sampleId: 'tram' }, 'k'),
    ).rejects.toMatchObject({ kind: 'demo_only' })
  })
  it('keeps private reports out of public views', async () => {
    const listed = (await demoApi.listPublic()).map((check) => check.id)
    expect(listed).not.toContain('concert')
    await expect(demoApi.getPublicReport('concert')).rejects.toMatchObject({ kind: 'forbidden' })
  })
  it('has valid citations and only local source links', () => {
    for (const { report } of SAMPLES) {
      if (!report) continue
      const cited = [...(report.correction ?? []), ...report.findings.map((finding) => finding.explanation)].flatMap((item) => item.cites ?? [])
      for (const n of cited) expect(report.sources[n - 1], `${report.id} cites ${n}`).toBeDefined()
      for (const source of report.sources) if (source.url) expect(source.url).toMatch(/^\/demo\/evidence\//)
    }
  })
})
