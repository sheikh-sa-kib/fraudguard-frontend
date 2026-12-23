import type { CheckRequest, CheckSummary, Job, Report } from './types'

export type ApiErrorKind = 'not_found' | 'forbidden' | 'network' | 'unavailable' | 'rejected' | 'demo_only'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  constructor(kind: ApiErrorKind, message: string) {
    super(message)
    this.kind = kind
  }
}

export interface Api {
  startCheck(request: CheckRequest, idempotencyKey: string): Promise<Job>
  getJob(id: string): Promise<Job>
  cancelJob(id: string): Promise<Job>
  listChecks(): Promise<CheckSummary[]>
  getReport(id: string): Promise<Report>
  setSaved(reportId: string, saved: boolean): Promise<void>
  listPublic(): Promise<CheckSummary[]>
  getPublicReport(id: string): Promise<Report>
}
