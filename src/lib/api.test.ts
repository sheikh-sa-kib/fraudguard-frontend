import { describe, expect, it, vi } from 'vitest'
import { createHttpApi } from './api'

const respond = (status: number, body: unknown = {}) =>
  vi.fn<typeof fetch>(async () => new Response(status === 204 ? null : JSON.stringify(body), { status }))

describe('HTTP API client', () => {
  it('sends links as JSON with an idempotency key', async () => {
    const fetcher = respond(200, { id: 'j1' })
    await createHttpApi('https://api.test', fetcher).startCheck({ type: 'link', value: 'https://a.com/', options: ['claim'], sampleId: 'tram' }, 'key-1')
    const [url, init] = fetcher.mock.calls[0]
    expect(url).toBe('https://api.test/checks')
    expect(init?.headers).toMatchObject({ 'Idempotency-Key': 'key-1', 'Content-Type': 'application/json' })
    expect(JSON.parse(init?.body as string)).toEqual({ type: 'link', value: 'https://a.com/', options: ['claim'] })
  })

  it('sends files as multipart', async () => {
    const fetcher = respond(200, { id: 'j1' })
    const file = new File(['x'], 'a.png', { type: 'image/png' })
    await createHttpApi('', fetcher).startCheck({ type: 'image', value: 'a.png', file, options: ['media'] }, 'k')
    const body = fetcher.mock.calls[0][1]?.body as FormData
    expect((body.get('file') as File).name).toBe('a.png')
    expect(JSON.parse(body.get('payload') as string).options).toEqual(['media'])
  })

  it.each([
    [404, 'not_found'],
    [401, 'forbidden'],
    [403, 'forbidden'],
    [422, 'rejected'],
    [503, 'unavailable'],
  ])('maps %i to %s', async (status, kind) => {
    await expect(createHttpApi('', respond(status)).getReport('x')).rejects.toMatchObject({ kind })
  })

  it('reports network failures and handles empty responses', async () => {
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('failed'))
    await expect(createHttpApi('', offline).listChecks()).rejects.toMatchObject({ kind: 'network' })
    const fetcher = respond(204)
    await expect(createHttpApi('', fetcher).setSaved('a/b', false)).resolves.toBeUndefined()
    expect(fetcher.mock.calls[0]).toMatchObject(['/reports/a%2Fb/saved', { method: 'DELETE' }])
  })
})
