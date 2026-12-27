import Image from 'next/image'
import { LocalizedLink } from '@/components/localized-link'
import { NewYearMenuContent } from '@/components/new-year-menu-content'
import { NewYearMenuVisibility } from '@/components/new-year-menu-visibility'
import { SeasonalPosterLightbox } from '@/components/seasonal-poster-lightbox'
import { seasonalEvents, isNewYearMenuActive, seasonalLocale } from '@/lib/seasonal-events'
import type { Locale } from '@/lib/i18n/config'

export function HomeNewYearFlute() {
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <span className="hero-champagne-flute" aria-hidden="true">
        <Image unoptimized className="hero-champagne-flute-still" src="/images/events/tifinagh-flute-reelle-static-v1.webp" alt="" width={272} height={676} loading="lazy" decoding="async" fetchPriority="low" />
        <picture className="hero-flute-overlay">
          <source media="(prefers-reduced-motion: no-preference)" srcSet="/images/events/tifinagh-champagne-bulles-reelles-overlay-v1.webp" type="image/webp" />
          <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="" width={120} height={215} loading="eager" decoding="async" fetchPriority="auto" />
        </picture>
      </span>
    </NewYearMenuVisibility>
  )
}

export function HomeNewYearHero({ locale }: { locale: Locale }) {
  const contentLocale = seasonalLocale(locale)
  const event = seasonalEvents[contentLocale].newYear
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <aside lang={contentLocale} dir="ltr" className="hero-new-year" aria-label={`${event.title} · ${event.date} · ${event.price}`}>
        <SeasonalPosterLightbox url={event.poster} title={`${event.title} · ${event.date} · ${event.price}`}
          openLabel={event.posterLabel} closeLabel={contentLocale === 'fr' ? 'Fermer' : 'Close'}
          zoomInLabel={contentLocale === 'fr' ? 'Agrandir' : 'Zoom in'}
          zoomOutLabel={contentLocale === 'fr' ? 'Réduire' : 'Zoom out'} discoverLabel={event.discover} />
      </aside>
    </NewYearMenuVisibility>
  )
}

export function HomeBourguignon({ locale }: { locale: Locale }) {
  const contentLocale = seasonalLocale(locale)
  const event = seasonalEvents[contentLocale].bourguignon
  return (
    <section lang={contentLocale} dir="ltr" className="seasonal-bourguignon section" aria-labelledby="bourguignon-title">
      {event.poster && (
        <div className="seasonal-bourguignon-visual">
          <SeasonalPosterLightbox url={event.poster} title={event.title} openLabel={event.posterLabel}
            closeLabel={contentLocale === 'fr' ? 'Fermer' : 'Close'}
            zoomInLabel={contentLocale === 'fr' ? 'Agrandir' : 'Zoom in'}
            zoomOutLabel={contentLocale === 'fr' ? 'Réduire' : 'Zoom out'}
            posterClassName="" triggerClassName="seasonal-bourguignon-poster-trigger" />
        </div>
      )}
      <div className="seasonal-bourguignon-copy">
        <p className="eyebrow">{event.eyebrow}</p>
        <h2 id="bourguignon-title">{event.title}</h2>
        <p>{event.intro}</p>
        <ul>{event.dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
        <p>{event.location}</p>
        <LocalizedLink href="/reservation" locale={locale} className="button button-primary" prefetch={false}>{event.book}</LocalizedLink>
      </div>
    </section>
  )
}

export function HomeNewYearMenu({ locale }: { locale: Locale }) {
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <NewYearMenuContent locale={seasonalLocale(locale)} bookingLocale={locale} />
    </NewYearMenuVisibility>
  )
}
