import Image from 'next/image'
import { LocalizedLink } from '@/components/localized-link'
import { NewYearMenuVisibility } from '@/components/new-year-menu-visibility'
import { seasonalEvents, isNewYearMenuActive, supportsSeasonalEvents } from '@/lib/seasonal-events'
import type { Locale } from '@/lib/i18n/config'

export function HomeNewYearHero({ locale }: { locale: Locale }) {
  if (!supportsSeasonalEvents(locale)) return null
  const event = seasonalEvents[locale].newYear
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <aside className="hero-new-year" aria-label={`${event.title} · ${event.date} · ${event.price}`}>
        <a className="hero-new-year-link" href="#menu-reveillon">
          <Image unoptimized className="hero-new-year-poster" src={event.poster} alt="" width={1024} height={1536} loading="lazy" decoding="async" fetchPriority="low" />
          <span className="hero-new-year-caption">{event.discover} <span aria-hidden="true">↓</span></span>
        </a>
      </aside>
    </NewYearMenuVisibility>
  )
}

export function HomeBourguignon({ locale }: { locale: Locale }) {
  if (!supportsSeasonalEvents(locale)) return null
  const event = seasonalEvents[locale].bourguignon
  return (
    <section className="seasonal-bourguignon section" aria-labelledby="bourguignon-title">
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
  if (!supportsSeasonalEvents(locale)) return null
  const event = seasonalEvents[locale].newYear
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()}>
      <section id="menu-reveillon" className="seasonal-new-year section" aria-labelledby="menu-reveillon-title">
        <div className="seasonal-new-year-heading">
          <p className="eyebrow">{event.date}</p>
          <h2 id="menu-reveillon-title">{event.title}</h2>
          <p className="seasonal-new-year-price">{event.price}</p>
          <p>{event.drinks}</p>
        </div>
        <div className="seasonal-new-year-courses">
          {event.courses.map((course) => (
            <div className="seasonal-course" key={course.title}>
              <h3>{course.title}</h3>
              <ul>{course.items.map(([title, detail]) => (
                <li key={title}><strong>{title}</strong><span>{detail}</span></li>
              ))}</ul>
            </div>
          ))}
        </div>
        <div className="seasonal-new-year-actions">
          <LocalizedLink href="/reservation" locale={locale} className="button button-primary" prefetch={false}>{event.book}</LocalizedLink>
          {event.poster && <a className="text-link" href={event.poster} target="_blank" rel="noopener noreferrer">{event.posterLabel}</a>}
        </div>
      </section>
    </NewYearMenuVisibility>
  )
}
