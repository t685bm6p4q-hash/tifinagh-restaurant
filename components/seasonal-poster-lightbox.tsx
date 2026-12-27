'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

type SeasonalPosterLightboxProps = {
  url: string
  title: string
  openLabel: string
  closeLabel: string
  zoomInLabel: string
  zoomOutLabel: string
  discoverLabel?: string
  posterWidth?: number
  posterHeight?: number
  posterClassName?: string
  triggerClassName?: string
  triggerMode?: 'image' | 'text'
}

export function SeasonalPosterLightbox({
  url, title, openLabel, closeLabel, zoomInLabel, zoomOutLabel, discoverLabel,
  posterWidth = 1024, posterHeight = 1536, posterClassName = "hero-new-year-poster", triggerClassName = "hero-new-year-poster-trigger", triggerMode = "image",
}: SeasonalPosterLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => { document.body.style.overflow = previous }
  }, [open])

  function show() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    setOpen(true)
  }

  function onClose() {
    setOpen(false)
    setZoomed(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <button ref={triggerRef} type="button" className={triggerClassName}
        aria-label={openLabel} aria-haspopup="dialog" onClick={show}>
        {triggerMode === 'text' ? openLabel : <Image unoptimized className={posterClassName} src={url} alt={title}
          width={posterWidth} height={posterHeight} loading="lazy" decoding="async" fetchPriority="low" />}
      </button>
      {discoverLabel && <a className="hero-new-year-link hero-new-year-caption" href="#menu-reveillon">
        {discoverLabel} <span aria-hidden="true">↓</span>
      </a>}
      <dialog ref={dialogRef} className="seasonal-poster-dialog" aria-label={title} onClose={onClose}>
        {open && (
          <>
            <div className="seasonal-poster-dialog-tools">
              <button type="button" className="button" onClick={() => setZoomed(value => !value)}
                aria-pressed={zoomed}>{zoomed ? zoomOutLabel : zoomInLabel}</button>
              <button ref={closeRef} type="button" className="button seasonal-poster-dialog-close" aria-label={closeLabel}
                onClick={() => dialogRef.current?.close()}>×</button>
            </div>
            <div className="seasonal-poster-dialog-view" data-zoomed={zoomed ? 'true' : 'false'}>
              <Image unoptimized src={url} alt={title} width={posterWidth} height={posterHeight} decoding="async" />
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
