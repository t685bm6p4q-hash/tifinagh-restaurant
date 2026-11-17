import { PageBreadcrumbs } from '@/components/page-breadcrumbs'
import { Header, Footer, PageIntro, MainContent } from '@/components/site-shell'
import { BookingChannels } from '@/components/booking-channels'
import { initPageI18n } from '@/lib/i18n'
import { type LocalePageParams } from '@/lib/i18n/metadata-for-locale-page'

export default async function Reservation({ params }: LocalePageParams) {
  const { dictionary, locale } = await initPageI18n(params)
  const p = dictionary.reservationPage
  const breadcrumbItems = [
    { name: dictionary.nav.home, path: '/' },
    { name: p.introTitle, path: '/reservation' },
  ]

  return (
    <>
      <Header />
      <MainContent className="reservation-page">
        <PageBreadcrumbs locale={locale} items={breadcrumbItems} />
        <PageIntro
          className="page-intro--reservation"
          eyebrow={p.introEyebrow}
          title={p.introTitle}
          text={p.introText}
        />
        <section className="form-wrap section reservation-form-section">
          <BookingChannels title={p.channelsTitle} />
        </section>
      </MainContent>
      <Footer />
    </>
  )
}