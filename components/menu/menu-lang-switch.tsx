'use client'

import type { MenuDayVariant } from '@/lib/menu-pdf'

type MenuLangSwitchProps = {
  variant: MenuDayVariant
  langToggleFr: string
  langToggleEn: string
  /** Note de repli FR (EN demandé mais absent). */
  describedBy?: string
  controlsId?: string
  onToggle: () => void
}

/** Deux boutons nommés dans leur langue, avec l'état de sélection explicite.
 * Le changement conserve exactement le mécanisme du lecteur existant. */
export function MenuLangSwitch({ variant, langToggleFr, langToggleEn, describedBy, controlsId = "menu-pdf-viewer-media-stack", onToggle }: MenuLangSwitchProps) {
  return (
    <div className="menu-lang-toggle">
      <div className="menu-lang-switch" role="group" aria-label={`${langToggleFr} / ${langToggleEn}`}>
        <div className="menu-lang-switch__panel" data-variant={variant}>
          <span className="menu-lang-switch__thumb" aria-hidden="true" />
          <button type="button" className={`menu-lang-switch__label${variant === 'fr' ? ' menu-lang-switch__label--on' : ''}`}
            lang="fr" aria-pressed={variant === 'fr'} aria-describedby={describedBy} aria-controls={controlsId}
            onClick={variant === 'fr' ? undefined : onToggle}>{langToggleFr}</button>
          <button type="button" className={`menu-lang-switch__label${variant === 'en' ? ' menu-lang-switch__label--on' : ''}`}
            lang="en" aria-pressed={variant === 'en'} aria-describedby={describedBy} aria-controls={controlsId}
            onClick={variant === 'en' ? undefined : onToggle}>{langToggleEn}</button>
        </div>
      </div>
    </div>
  )
}
