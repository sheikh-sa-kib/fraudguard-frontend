import { Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { UPLOAD_RULES } from '../config'
import { ACCEPT, fileError } from '../lib/input'
import { Button } from './Button'

export function Dropzone({ onFile, compact = false }: { onFile: (file: File) => void; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const accept = (files: FileList | null) => {
    if (!files?.length) return
    const problem = files.length > 1 ? 'Add one file at a time.' : fileError(files[0])
    setError(problem)
    if (!problem) onFile(files[0])
  }

  return (
    <div className={compact ? 'flex flex-1 flex-col' : ''}>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          accept(event.dataTransfer.files)
        }}
        className={`flex items-center gap-4 rounded-panel border-2 border-dashed transition-colors duration-150 ${dragging ? 'border-violet bg-lavender-2' : 'border-violet/35 bg-white'} ${compact ? 'min-h-20 flex-1 flex-wrap px-4 py-3 sm:flex-none' : 'min-h-72 flex-col justify-center p-8 text-center'}`}
      >
        <span className={`${compact ? 'max-sm:hidden' : ''} grid size-12 shrink-0 place-items-center rounded-control bg-lavender text-violet transition-transform duration-200 ease-out ${dragging ? '-translate-y-1' : ''}`}>
          <Upload size={22} aria-hidden />
        </span>
        <div className={compact ? 'min-w-40 flex-1' : ''}>
          <p className="font-semibold text-ink">{dragging ? 'Drop to add the file' : 'Drop a file here'}</p>
          <p className="text-sm text-muted">Images, video, audio or PDF</p>
        </div>
        <Button variant="secondary" onClick={() => input.current?.click()}>
          Choose file
        </Button>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          aria-label="Choose a file to check"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            accept(event.target.files)
            event.target.value = ''
          }}
        />
      </div>
      {error && (
        <p role="alert" className={`text-sm font-medium text-bad ${compact ? 'mt-1.5' : 'mt-2'}`}>
          {error}
        </p>
      )}
      {compact && !error && <p className="mt-1.5 text-sm text-muted">Nothing is sent until you start the check.</p>}
      {!compact && (
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
          {Object.values(UPLOAD_RULES).map((rule) => (
            <div key={rule.label}>
              <dt className="font-semibold text-ink">{rule.label}</dt>
              <dd className="text-muted">
                {rule.formats}, up to {rule.maxMb} MB
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
