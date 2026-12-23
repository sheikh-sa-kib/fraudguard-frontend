import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { useToast } from '../components/Toast'
import { api } from './api'
import { ApiError } from './contract'
import { language, t } from './i18n'
import type { CheckRequest, CheckSummary, Job, Report } from './types'

const POLL_MS = 1000
const MAX_BACKOFF_MS = 15000
const MAX_FAILED_POLLS = 6

const isLive = (job?: Job) => !job || job.status === 'queued' || job.status === 'running'
const isPermanent = (error: unknown) =>
  error instanceof ApiError && (error.kind === 'not_found' || error.kind === 'forbidden')

export const retry = (count: number, error: unknown) => !isPermanent(error) && count < 2

/** Keeps the page as it is while the same content loads in another language. Keys end with the language. */
const sameContent =
  (key: readonly unknown[]) =>
  <T,>(previous: T | undefined, query?: { queryKey: readonly unknown[] }) =>
    query && key.slice(0, -1).every((part, i) => part === query.queryKey[i]) ? previous : undefined

export const useChecks = () =>
  useQuery({
    queryKey: ['checks', language()],
    placeholderData: sameContent(['checks', language()]),
    queryFn: api.listChecks,
    refetchInterval: ({ state }) =>
      state.data?.some((check) => check.status === 'queued' || check.status === 'running') ? 3000 : false,
  })

export const usePublicReports = () => 
  useQuery({ queryKey: ['public', language()], placeholderData: sameContent(['public', language()]), queryFn: api.listPublic })

export const useReport = (id: string, scope: 'private' | 'public') =>
  useQuery({
    queryKey: ['report', scope, id, language()],
    placeholderData: sameContent(['report', scope, id, language()]),
    queryFn: () => (scope === 'public' ? api.getPublicReport(id) : api.getReport(id)),
  })

/** Polls while the job runs. Slows down after errors and stops after several in a row. */
export function useJob(id: string) {
  const failures = useRef(0)
  return useQuery({
    queryKey: ['job', id, language()],
    placeholderData: sameContent(['job', id, language()]),
    queryFn: async () => {
      try {
        const job = await api.getJob(id)
        failures.current = 0
        return job
      } catch (error) {
        failures.current += 1
        throw error
      }
    },
    retry: false,
    refetchInterval: ({ state }) => {
      if (isPermanent(state.error) || !isLive(state.data)) return false
      if (failures.current >= MAX_FAILED_POLLS) return false
      return Math.min(POLL_MS * 2 ** failures.current, MAX_BACKOFF_MS)
    },
  })
}

export function useStartCheck() {
  const client = useQueryClient()
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null)
  return useMutation({
    mutationFn: (request: CheckRequest) => {
      // Retrying the same content reuses the key, so the server can ignore duplicates.
      const { file, ...rest } = request
      const fingerprint = JSON.stringify([rest, file?.name, file?.size, file?.lastModified])
      if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: crypto.randomUUID() }
      return api.startCheck(request, attempt.current.key)
    },
    onSuccess: (job) => {
      attempt.current = null
      client.setQueryData(['job', job.id, language()], job)
      void client.invalidateQueries({ queryKey: ['checks'] })
    },
  })
}

export function useCancelJob(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.cancelJob(id),
    onSuccess: (job) => {
      client.setQueryData(['job', id, language()], job)
      void client.invalidateQueries({ queryKey: ['checks'] })
    },
  })
}

export function useToggleSaved() {
  const client = useQueryClient()
  const toast = useToast()

  const apply = (reportId: string, saved: boolean) => {
    client.setQueriesData<CheckSummary[]>({ queryKey: ['checks'] }, (list) =>
      list?.map((check) => (check.reportId === reportId ? { ...check, saved } : check)),
    )
    client.setQueriesData<Report>({ queryKey: ['report'] }, (report) =>
      report?.id === reportId ? { ...report, saved } : report,
    )
  }

  const mutation = useMutation({
    mutationFn: ({ reportId, saved }: { reportId: string; saved: boolean }) => api.setSaved(reportId, saved),
    onMutate: async ({ reportId, saved }) => {
      // An older Undo would act on the state before this change.
      toast(null)
      await client.cancelQueries({ queryKey: ['checks'] })
      apply(reportId, saved)
    },
    onError: (_error, { reportId, saved }) => {
      apply(reportId, !saved)
      toast({ message: saved ? t('Couldn’t save the report. Try again.') : t('Couldn’t remove the report. Try again.') })
    },
    onSuccess: (_data, { reportId, saved }) =>
      toast({
        message: saved ? t('Report saved') : t('Removed from Saved'),
        action: { label: t('Undo'), run: () => mutation.mutate({ reportId, saved: !saved }) },
      }),
    onSettled: () => client.invalidateQueries({ queryKey: ['checks'] }),
  })
  return (reportId: string, saved: boolean) => mutation.mutate({ reportId, saved })
}
