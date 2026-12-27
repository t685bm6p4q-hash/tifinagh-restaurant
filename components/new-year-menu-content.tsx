import { SeasonalPosterLightbox } from '@/components/seasonal-poster-lightbox'
import Link from 'next/link'
import { localeHref } from '@/lib/i18n/locale-path'
import type { Locale } from '@/lib/i18n/config'
import { seasonalEvents } from '@/lib/seasonal-events'

/** Le même menu bilingue, sur l'accueil et dans le lecteur Menu du jour. */
export function NewYearMenuContent({ locale, bookingLocale = locale, showPoster = false }: { locale: 'fr' | 'en'; bookingLocale?: Locale; showPoster?: boolean }) {
  const event = seasonalEvents[locale].newYear
  const viewer = {
    url: event.poster,
    posterWidth: event.posterWidth, posterHeight: event.posterHeight,
    title: `${event.title} · ${event.date} · ${event.price}`,
    openLabel: event.posterLabel,
    closeLabel: locale === 'fr' ? 'Fermer' : 'Close',
    zoomInLabel: locale === 'fr' ? 'Agrandir' : 'Zoom in',
    zoomOutLabel: locale === 'fr' ? 'Réduire' : 'Zoom out',
  }
  return (
      <section id="menu-reveillon" lang={locale} dir="ltr" className="seasonal-new-year section" aria-labelledby="menu-reveillon-title">
        <div className="seasonal-new-year-heading">
          <p className="eyebrow">{event.date}</p>
          <h2 id="menu-reveillon-title">{event.title}</h2>
          <p className="seasonal-new-year-price">{event.price}</p>
          <p>{event.drinks}</p>
        </div>
        {showPoster && (
          <div className="seasonal-new-year-poster">
            <SeasonalPosterLightbox {...viewer} posterClassName="" triggerClassName="seasonal-new-year-poster-trigger" />
          </div>
        )}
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
          <Link href={localeHref("/reservation", bookingLocale)} className="button button-primary" prefetch={false}>{event.book}</Link>
          {event.poster && <SeasonalPosterLightbox {...viewer}
            triggerMode="text" triggerClassName="text-link seasonal-poster-text-trigger" />}
        </div>
      </section>
  )
}
