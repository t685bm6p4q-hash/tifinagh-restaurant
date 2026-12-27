'use client'

import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { NewYearMenuContent } from '@/components/new-year-menu-content'
import { useNewYearActive } from '@/components/new-year-menu-visibility'
import { seasonalLocale } from '@/lib/seasonal-events'
import { localeCookieName } from '@/lib/i18n/config'
import { pulseUiHaptic } from '@/lib/ui-haptic'
import { MenuDishesDetails } from '@/components/menu/menu-dishes-details'
import { MenuLangSwitch } from '@/components/menu/menu-lang-switch'
import { MenuFloatingFullscreenBadges } from '@/components/menu/menu-floating-fullscreen-badges'
import { MenuMediaPreview } from '@/components/menu/menu-media-preview'
import { MenuPdfInlineControls } from '@/components/menu/menu-pdf-inline-controls'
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
  props: MenuPdfViewerClientProps & { children?: ReactNode; dailyExtras?: ReactNode; initialSeasonalActive: boolean; initialMenuType?: 'daily' | 'new-year' },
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
    initialMenuType = 'daily',
    ...stateInput
  } = props
  const state = useMenuViewerState(stateInput)
  const usesServerMedia = state.mediaKey === initialSnapshotKey
  const mediaStackRef = useRef<HTMLDivElement>(null)
  const [pdfPlaceholderHeight, setPdfPlaceholderHeight] = useState(0)
  const inlinePdfFullscreen = state.fullscreen && state.displayKind === 'pdf'
  const openMenuFullscreen = () => {
    if (state.displayKind === 'pdf') setPdfPlaceholderHeight(mediaStackRef.current?.getBoundingClientRect().height ?? 0)
    state.openFullscreen()
  }
  const router = useRouter()
  const [menuType, setMenuType] = useState<'daily' | 'new-year'>(initialMenuType)
  const selectMenuType = (next: 'daily' | 'new-year') => {
    setMenuType(next)
    const url = new URL(location.href)
    if (next === 'new-year') url.searchParams.set('menu', 'nouvel-an')
    else url.searchParams.delete('menu')
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  }
  const newYearActive = useNewYearActive(initialSeasonalActive)
  const seasonalAvailable = newYearActive
  const showSeasonal = seasonalAvailable && menuType === 'new-year'
  const seasonalVariant = seasonalLocale(locale)
  const displayedVariant = showSeasonal ? seasonalVariant : state.variant
  const selectLanguage = (next: 'fr' | 'en') => {
    if (locale === next) return
    pulseUiHaptic()
    // Même cookie que le sélecteur global, sans invalider le cache du site
    // entier pour une navigation locale et sans modifier les traductions.
    document.cookie = `${localeCookieName}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
    const query = showSeasonal ? '?menu=nouvel-an' : ''
    router.replace(localeHref('/menu-du-jour', next) + query, { scroll: false })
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
        onSelect={selectLanguage}
      />
  )



  return (
    <>
      {seasonalAvailable ? (
        <div className="menu-viewer-switches">
          {languageSwitch}
          <div className="menu-type-switch" lang={seasonalLocale(locale)} dir="ltr" role="group" aria-label={french ? 'Type de menu' : 'Menu type'}>
            <button type="button" aria-pressed={!showSeasonal} aria-controls={showSeasonal ? 'menu-reveillon' : 'menu-pdf-viewer-media-stack'} onClick={() => selectMenuType('daily')}>{dailyLabel}</button>
            <button type="button" aria-pressed={showSeasonal} aria-controls={showSeasonal ? 'menu-reveillon' : 'menu-pdf-viewer-media-stack'} onClick={() => selectMenuType('new-year')}>{seasonalLabel}</button>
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

      {inlinePdfFullscreen && <div aria-hidden="true" style={{ height: pdfPlaceholderHeight }} />}
      <div
        ref={mediaStackRef}
        className={`menu-pdf-viewer-media-stack${!usesServerMedia ? ' menu-pdf-viewer-media-stack--client-media' : ''}${inlinePdfFullscreen ? ' menu-pdf-viewer-media-stack--pdf-fullscreen' : ''}`}
        id="menu-pdf-viewer-media-stack"
        role={inlinePdfFullscreen ? 'dialog' : undefined}
        aria-modal={inlinePdfFullscreen ? true : undefined}
        aria-label={inlinePdfFullscreen ? state.label : undefined}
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
          onOpenLightbox={openMenuFullscreen}
          overlayOnly={usesServerMedia}
        />
        <MenuFloatingFullscreenBadges
          labels={state.fullscreenUi}
          onOpenLightbox={openMenuFullscreen}
        />
        {inlinePdfFullscreen && <MenuPdfInlineControls dialogRef={mediaStackRef}
          closeLabel={state.fullscreenUi.back} onClose={state.closeFullscreen} />}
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

      {state.fullscreen && !inlinePdfFullscreen ? (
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
