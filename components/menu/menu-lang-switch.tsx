'use client'

import type { MenuDayVariant } from '@/lib/menu-pdf'

type MenuLangSwitchProps = {
  variant: MenuDayVariant
  langToggleFr: string
  langToggleEn: string
  /** Note de repli FR (EN demandé mais absent). */
  describedBy?: string
  controlsId?: string
  onSelect: (variant: MenuDayVariant) => void
}

/** Deux boutons nommés dans leur langue, avec l'état de sélection explicite.
 * La sélection synchronise la langue du menu et celle de sa page. */
export function MenuLangSwitch({ variant, langToggleFr, langToggleEn, describedBy, controlsId = "menu-pdf-viewer-media-stack", onSelect }: MenuLangSwitchProps) {
  return (
    <div className="menu-lang-toggle">
      <div className="menu-lang-switch" role="group" aria-label={`${langToggleFr} / ${langToggleEn}`}>
        <div className="menu-lang-switch__panel" data-variant={variant}>
          <span className="menu-lang-switch__thumb" aria-hidden="true" />
          <button type="button" className={`menu-lang-switch__label${variant === 'fr' ? ' menu-lang-switch__label--on' : ''}`}
            lang="fr" aria-pressed={variant === 'fr'} aria-describedby={describedBy} aria-controls={controlsId}
            onClick={() => onSelect('fr')}>{langToggleFr}</button>
          <button type="button" className={`menu-lang-switch__label${variant === 'en' ? ' menu-lang-switch__label--on' : ''}`}
            lang="en" aria-pressed={variant === 'en'} aria-describedby={describedBy} aria-controls={controlsId}
            onClick={() => onSelect('en')}>{langToggleEn}</button>
        </div>
      </div>
    </div>
  )
}
