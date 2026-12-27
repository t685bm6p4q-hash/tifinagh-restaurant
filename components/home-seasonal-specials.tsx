import Image from 'next/image'
import { LocalizedLink } from '@/components/localized-link'
import { NewYearMenuContent } from '@/components/new-year-menu-content'
import { NewYearMenuVisibility } from '@/components/new-year-menu-visibility'
import { seasonalEvents, isNewYearMenuActive, seasonalLocale } from '@/lib/seasonal-events'
import type { Locale } from '@/lib/i18n/config'

export function HomeNewYearHero({ locale }: { locale: Locale }) {
  const contentLocale = seasonalLocale(locale)
  const event = seasonalEvents[contentLocale].newYear
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <Image unoptimized className="hero-champagne-flute" src="/images/events/tifinagh-flute-reelle-static-v1.webp" alt="" aria-hidden="true" width={272} height={676} loading="lazy" decoding="async" fetchPriority="low" />
      <aside lang={contentLocale} dir="ltr" className="hero-new-year" aria-label={`${event.title} · ${event.date} · ${event.price}`}>
        <span className="hero-new-year-photo-bubbles" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <a className="hero-new-year-link" href="#menu-reveillon">
          <Image unoptimized className="hero-new-year-poster" src={event.poster} alt="" width={1024} height={1536} loading="lazy" decoding="async" fetchPriority="low" />
          <span className="hero-new-year-caption">{event.discover} <span aria-hidden="true">↓</span></span>
        </a>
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
        <a className="seasonal-bourguignon-visual" href={event.poster} target="_blank" rel="noopener noreferrer" aria-label={event.posterLabel}>
          <Image unoptimized src={event.poster} alt="" width={1024} height={1536} decoding="async" loading="lazy" />
        </a>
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
