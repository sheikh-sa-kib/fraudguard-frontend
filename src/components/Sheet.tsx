import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { t } from '../lib/i18n'

const PLACEMENT = {
  left: 'm-0 mr-auto h-dvh max-h-none w-72 max-w-[85vw] [--from:-2rem]',
  right: 'm-0 ml-auto h-dvh max-h-none w-80 max-w-[88vw] [--from:2rem]',
  bottom: 'mx-0 mt-auto mb-0 w-full max-w-none rounded-t-panel [--from-y:2rem]',
  center: 'm-auto w-[min(27rem,calc(100vw-2rem))] rounded-panel [--from-y:0.75rem]',
}

/** Native dialog: focus trap, Escape and focus return come from the browser. */
export function Sheet({
  open,
  onClose,
  title,
  placement,
  dark = false,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  placement: keyof typeof PLACEMENT
  dark?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`${PLACEMENT[placement]} ${dark ? 'on-dark bg-night text-white' : 'bg-white text-body'}`}
    >
      {open && (
        <div className="flex h-full flex-col p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className={`text-lg ${dark ? 'text-white' : ''}`}>{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Close')}
              className={`-mr-2 grid size-11 place-items-center rounded-control ${dark ? 'hover:bg-white/10' : 'hover:bg-tint'}`}
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
