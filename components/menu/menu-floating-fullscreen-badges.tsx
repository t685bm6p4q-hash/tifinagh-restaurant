'use client'

import type { MouseEvent } from 'react'
import { MaximizeIcon } from '@/components/icons'
import type { MenuFullscreenLabels } from '@/lib/menu-viewer-types'

type MenuFloatingFullscreenBadgesProps = {
  labels: MenuFullscreenLabels
  onOpenLightbox: () => void
}

export function MenuFloatingFullscreenBadges({
  labels,
  onOpenLightbox,
}: MenuFloatingFullscreenBadgesProps) {
  const openLightbox = (event: MouseEvent) => {
    event.stopPropagation()
    onOpenLightbox()
  }

  return (
    <div className="menu-pdf-float-actions">
      <button
        type="button"
        className="menu-pdf-preview-badge menu-pdf-preview-badge--lightbox"
        onClick={openLightbox}
        aria-label={labels.open}
      >
        <MaximizeIcon size={18} />
        <span className="menu-pdf-preview-badge__text">{labels.short}</span>
      </button>

    </div>
  )
}
