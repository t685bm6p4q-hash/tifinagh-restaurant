'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { NewYearMenuContent } from '@/components/new-year-menu-content'
import { useNewYearActive } from '@/components/new-year-menu-visibility'
import { seasonalLocale } from '@/lib/seasonal-events'
import type { Locale } from '@/lib/i18n/config'
import { MenuDishesDetails } from '@/components/menu/menu-dishes-details'
import { MenuLangSwitch } from '@/components/menu/menu-lang-switch'
import { MenuFloatingFullscreenBadges } from '@/components/menu/menu-floating-fullscreen-badges'
import { MenuMediaPreview } from '@/components/menu/menu-media-preview'
import { useMenuViewerState } from '@/components/menu/use-menu-viewer-state'
import { MenuShareButton } from '@/components/menu-share-button'
import { localeHref } from '@/lib/i18n/locale-path'
import type { MenuPdfViewerClientProps } from '@/lib/menu-viewer-types'
import type { ReactNode } from 'react'

const MenuPdfFullscreen = dynamic(
  () => import('@/components/menu-pdf-fullscreen').then((m) => m.MenuPdfFullscreen),
  { ssr: false },
)

export function MenuPdfViewerClient(
  props: MenuPdfViewerClientProps & { children?: ReactNode; dailyExtras?: ReactNode; initialSeasonalActive: boolean },
) {
  const {
    initialSnapshotKey,
    locale,
    langToggleFr,
    langToggleEn,
    enFallbackNote,
    share,
    children,
    dailyExtras,
    initialSeasonalActive,
    ...stateInput
  } = props
  const state = useMenuViewerState(stateInput)
  const usesServerMedia = state.mediaKey === initialSnapshotKey
  const [menuType, setMenuType] = useState<'daily' | 'new-year'>('daily')
  const newYearActive = useNewYearActive(initialSeasonalActive)
  const seasonalAvailable = newYearActive
  const showSeasonal = seasonalAvailable && menuType === 'new-year'
  const [seasonalChoice, setSeasonalChoice] = useState<{ base: Locale; variant: 'fr' | 'en' } | null>(null)
  const seasonalVariant = seasonalChoice?.base === locale ? seasonalChoice.variant : seasonalLocale(locale)
  const displayedVariant = showSeasonal ? seasonalVariant : state.variant
  const toggleLanguage = () => {
    const next = displayedVariant === 'fr' ? 'en' : 'fr'
    setSeasonalChoice({ base: locale, variant: next })
    if (state.variant !== next) state.toggleMenuLang()
  }
  const french = locale === 'fr'
  const dailyLabel = french ? 'Menu du jour' : 'Today’s menu'
  const seasonalLabel = french ? 'Menu du Nouvel An' : 'New Year’s Eve menu'
  const languageSwitch = (
      <MenuLangSwitch
        variant={displayedVariant}
        langToggleFr={langToggleFr}
        langToggleEn={langToggleEn}
        describedBy={!showSeasonal && state.showEnFallback ? 'menu-lang-fallback' : undefined}
        controlsId={showSeasonal ? 'menu-reveillon' : 'menu-pdf-viewer-media-stack'}
        onToggle={toggleLanguage}
      />
  )

  useEffect(() => {
    const root = document.getElementById('menu-pdf-viewer-media-stack')
    if (!root) return
    root.classList.toggle('menu-pdf-viewer-media-stack--client-media', !usesServerMedia)
  }, [usesServerMedia, showSeasonal])

  return (
    <>
      {seasonalAvailable ? (
        <div className="menu-viewer-switches">
          {languageSwitch}
          <div className="menu-type-switch" lang={seasonalLocale(locale)} dir="ltr" role="group" aria-label={french ? 'Type de menu' : 'Menu type'}>
            <button type="button" aria-pressed={!showSeasonal} aria-controls={showSeasonal ? 'menu-reveillon' : 'menu-pdf-viewer-media-stack'} onClick={() => setMenuType('daily')}>{dailyLabel}</button>
            <button type="button" aria-pressed={showSeasonal} aria-controls={showSeasonal ? 'menu-reveillon' : 'menu-pdf-viewer-media-stack'} onClick={() => setMenuType('new-year')}>{seasonalLabel}</button>
          </div>
        </div>
      ) : languageSwitch}
      {showSeasonal ? <NewYearMenuContent locale={seasonalVariant} bookingLocale={locale} showPoster /> : (
        <>
      {state.showEnFallback ? (
        <p id="menu-lang-fallback" className="menu-lang-fallback" role="status">
          {enFallbackNote}
        </p>
      ) : null}

      <div
        className="menu-pdf-viewer-media-stack"
        id="menu-pdf-viewer-media-stack"
      >
        {children}
        <MenuMediaPreview
          displayKind={state.displayKind}
          label={state.label}
          embedUrl={state.embedUrl}
          previewImageUrl={state.previewImageUrl}
          previewSrcSet={state.previewSrcSet}
          servedVariant={state.servedVariant}
          servedRevision={state.servedRevision}
          dishesDescribedBy={state.dishesId}
          previewAriaLabel={state.previewAriaLabel}
          onOpenLightbox={state.openFullscreen}
          overlayOnly={usesServerMedia}
        />
        <MenuFloatingFullscreenBadges
          displayKind={state.displayKind}
          pdfDownloadUrl={state.url}
          labels={state.fullscreenUi}
          onOpenLightbox={state.openFullscreen}
        />
      </div>

      {state.dishesId ? (
        <MenuDishesDetails
          dishesId={state.dishesId}
          lang={state.dishesLang}
          lines={state.dishesLines}
        />
      ) : null}

      <MenuShareButton
        label={share.label}
        copiedLabel={share.copiedLabel}
        shareTitle={share.shareTitle}
        shareText={share.shareText}
      />

      {state.fullscreen ? (
        <MenuPdfFullscreen
          url={state.lightboxUrl}
          label={state.label}
          displayKind={state.displayKind}
          closeLabel={state.fullscreenUi.back}
          reserveLabel={state.reserveLabel}
          reservationHref={localeHref('/reservation', locale)}
          onClose={state.closeFullscreen}
        />
      ) : null}
      {dailyExtras}
        </>
      )}
    </>
  )
}
