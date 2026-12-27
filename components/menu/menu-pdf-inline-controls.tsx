'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { useDialogFocus } from '@/components/use-dialog-focus'

/** Plein écran PDF : conserve le même iframe (aucun rechargement du document). */
export function MenuPdfInlineControls({
  dialogRef, closeLabel, onClose,
}: {
  dialogRef: RefObject<HTMLDivElement | null>
  closeLabel: string
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useDialogFocus(dialogRef, closeRef, onClose)
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])

  return (
    <button ref={closeRef} type="button" className="menu-pdf-fullscreen-close"
      onClick={onClose} aria-label={closeLabel}>
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth={2.25}
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
