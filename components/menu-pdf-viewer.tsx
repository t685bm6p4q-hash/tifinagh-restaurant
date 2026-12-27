import type { ReactNode } from 'react'
import { isNewYearMenuActive } from '@/lib/seasonal-events'
import { MenuMediaPreviewServer } from '@/components/menu/menu-media-preview-server'
import { MenuPdfViewerClient } from '@/components/menu-pdf-viewer-client'
import { buildMenuViewerInitialSnapshot } from '@/lib/menu-viewer-initial-snapshot'
import { buildMenuPdfViewerClientProps } from '@/lib/menu-pdf-viewer-props'
import type { Locale } from '@/lib/i18n/config'
import { getMenuPdfViewerContext } from '@/lib/menu-pdf-viewer-context'

/** Menu du jour — iframe PDF ou image, avec bascule FR / EN. */
export async function MenuPdfViewer({ locale, dailyExtras, initialMenuType = 'daily' }: { locale: Locale; dailyExtras?: ReactNode; initialMenuType?: 'daily' | 'new-year' }) {
  const ctx = await getMenuPdfViewerContext(locale)
  const initialSnapshot = buildMenuViewerInitialSnapshot(ctx)

  return (
    <MenuPdfViewerClient
      {...buildMenuPdfViewerClientProps(ctx)}
      initialSnapshotKey={initialSnapshot.key}
      locale={ctx.locale}
      initialSeasonalActive={isNewYearMenuActive()}
      initialMenuType={initialMenuType}
      dailyExtras={dailyExtras}
    >
      <MenuMediaPreviewServer snapshot={initialSnapshot} />
    </MenuPdfViewerClient>
  )
}
