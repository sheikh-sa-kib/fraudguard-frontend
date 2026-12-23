import { API_BASE_URL, IS_DEMO } from '../config'
import { ApiError, type Api } from './contract'
import { demoApi } from './demo/client'
import { language } from './i18n'

export function createHttpApi(baseUrl: string, fetcher: typeof fetch = (...args) => fetch(...args)): Api {
  async function call<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response
    try {
      response = await fetcher(`${baseUrl}${path}`, {
        credentials: 'include',
        ...init,
        headers: { 'Accept-Language': language(), ...init?.headers },
      })
    } catch {
      throw new ApiError('network', 'We couldn’t reach the service. Check your connection and try again.')
    }
    if (response.status === 404) throw new ApiError('not_found', 'We couldn’t find that.')
    if (response.status === 401 || response.status === 403) throw new ApiError('forbidden', 'You don’t have access to this.')
    if (response.status >= 500) throw new ApiError('unavailable', 'The service is unavailable right now. Try again shortly.')
    if (!response.ok) throw new ApiError('rejected', 'The service couldn’t accept this. Review it and try again.')
    return (response.status === 204 ? undefined : await response.json()) as T
  }
  const id = encodeURIComponent

  return {
    startCheck({ file, sampleId: _sampleId, ...payload }, idempotencyKey) {
      const headers: Record<string, string> = { 'Idempotency-Key': idempotencyKey }
      if (!file) {
        headers['Content-Type'] = 'application/json'
        return call('/checks', { method: 'POST', headers, body: JSON.stringify(payload) })
      }
      const body = new FormData()
      body.set('payload', JSON.stringify(payload))
      body.set('file', file)
      return call('/checks', { method: 'POST', headers, body })
    },
    getJob: (jobId) => call(`/checks/${id(jobId)}`),
    cancelJob: (jobId) => call(`/checks/${id(jobId)}/cancel`, { method: 'POST' }),
    listChecks: () => call('/checks'),
    getReport: (reportId) => call(`/reports/${id(reportId)}`),
    setSaved: (reportId, saved) => call(`/reports/${id(reportId)}/saved`, { method: saved ? 'PUT' : 'DELETE' }),
    listPublic: () => call('/public/reports'),
    getPublicReport: (reportId) => call(`/public/reports/${id(reportId)}`),
  }
}

export const api: Api = IS_DEMO ? demoApi : createHttpApi(API_BASE_URL)
