
import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarDaysIcon } from '@/components/icons'
import { PageBreadcrumbs } from '@/components/page-breadcrumbs'
import { Header, Footer, PageIntro, MainContent } from '@/components/site-shell'
import { MenuCrossLink } from '@/components/menu-cross-link'
import { MenuDayServicePricing } from '@/components/menu-day-service-pricing'
import { MenuPdfPreloadLinks } from '@/components/menu-pdf-preload-links'
import { MenuPdfViewer } from '@/components/menu-pdf-viewer'
import { phoneDisplay, phoneTel } from '@/lib/restaurant-data'
import {
  resolveDailyMenuIntroDisplay,
  resolveDailyMenuIntroText,
} from '@/lib/daily-menu-intro-text'
import { bindPageLocale } from '@/lib/i18n/bind-page-locale'
import { getDictionary } from '@/lib/i18n/get-locale'
import { initPageI18n, localeHref } from '@/lib/i18n'
import { type LocalePageParams } from '@/lib/i18n/metadata-for-locale-page'
import { buildPageMetadata } from '@/lib/i18n/page-metadata'

/** Menu servi depuis Blob — pas de cache HTML statique. */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocalePageParams): Promise<Metadata> {
  const locale = bindPageLocale((await params).locale)
  const dictionary = getDictionary(locale)
  const description = await resolveDailyMenuIntroText(locale, dictionary.dailyMenuPage)
  return buildPageMetadata('menuDuJour', locale, undefined, { description })
}

export default async function MenuDuJour({ params, searchParams }: LocalePageParams & { searchParams: Promise<{ menu?: string | string[] }> }) {
  const { dictionary, locale } = await initPageI18n(params)
  const d = dictionary.dailyMenuPage
  const initialMenuType = (await searchParams).menu === 'nouvel-an' ? 'new-year' : 'daily'
  const introDisplay = await resolveDailyMenuIntroDisplay(locale, d)
  const breadcrumbItems = [
    { name: dictionary.nav.home, path: '/' },
    { name: d.introTitle, path: '/menu-du-jour' },
  ]

  return (
    <>
      <MenuPdfPreloadLinks locale={locale} />
      <Header />
      <MainContent className="menu-jour-page">
        <PageBreadcrumbs locale={locale} items={breadcrumbItems} />
        <PageIntro
          className="page-intro--menu-jour"
          title={d.introTitle}
          belowTitle={
            introDisplay.kind === 'updated' ? (
              <p className="menu-jour-updated-at">{introDisplay.line}</p>
            ) : (
              <p className="menu-jour-intro-fallback">{introDisplay.line}</p>
            )
          }
        />

        <section className="section menu-pdf-section" aria-label={d.introTitle}>
          <MenuPdfViewer locale={locale} initialMenuType={initialMenuType} dailyExtras={<MenuDayServicePricing copy={d} />} />
        </section>

        <section className="section menu-jour-info">
          <div className="menu-jour-info-inner">
            <p className="menu-jour-info-note">{d.limitedNote}</p>
            <Link className="button button-primary" href={localeHref('/reservation', locale)} prefetch={false}>
              <CalendarDaysIcon size={16} aria-hidden="true" />
              {d.bookNow}
            </Link>
          </div>
        </section>

        <MenuCrossLink
          eyebrow={d.carteInviteEyebrow}
          title={d.carteInviteTitle}
          text={d.carteInviteText}
          href={localeHref('/carte', locale)}
          cta={d.carteInviteCta}
          variant="to-carte"
        />

        <MenuCrossLink
          eyebrow={dictionary.carte.drinksInviteEyebrow}
          title={dictionary.carte.drinksInviteTitle}
          text={dictionary.carte.drinksInviteText}
          href={localeHref('/carte/boissons', locale)}
          cta={dictionary.carte.drinksInviteCta}
          variant="to-drinks"
        />

        <section className="section menu-jour-hours">
          <div className="menu-jour-hours-inner">
            <h2>{d.hoursTitle}</h2>
            <p>
              <strong>{dictionary.contact.hoursDays} :</strong> {dictionary.common.hoursRange}
            </p>
            <p className="menu-jour-phone">
              {d.phoneLabel}{' '}
              <a className="contact-phone-link" href={phoneTel}>
                {phoneDisplay}
              </a>
            </p>
          </div>
        </section>

        <section className="menu-jour-seo-footnote" aria-label={d.introTitle}>
          <p>{d.localSeoFootnote}</p>
        </section>
      </MainContent>
      <Footer />
    </>
  )
}
