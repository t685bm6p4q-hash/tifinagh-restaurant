import Image from 'next/image'
import Link from 'next/link'
import { localeHref } from '@/lib/i18n/locale-path'
import type { Locale } from '@/lib/i18n/config'
import { seasonalEvents } from '@/lib/seasonal-events'

/** Le même menu bilingue, sur l'accueil et dans le lecteur Menu du jour. */
export function NewYearMenuContent({ locale, bookingLocale = locale, showPoster = false }: { locale: 'fr' | 'en'; bookingLocale?: Locale; showPoster?: boolean }) {
  const event = seasonalEvents[locale].newYear
  return (
      <section id="menu-reveillon" lang={locale} dir="ltr" className="seasonal-new-year section" aria-labelledby="menu-reveillon-title">
        <div className="seasonal-new-year-heading">
          <p className="eyebrow">{event.date}</p>
          <h2 id="menu-reveillon-title">{event.title}</h2>
          <p className="seasonal-new-year-price">{event.price}</p>
          <p>{event.drinks}</p>
        </div>
        {showPoster && (
          <a className="seasonal-new-year-poster" href={event.poster} target="_blank" rel="noopener noreferrer" aria-label={event.posterLabel}>
            <Image unoptimized src={event.poster} alt="" width={1024} height={1536} loading="lazy" decoding="async" />
          </a>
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
          {event.poster && <a className="text-link" href={event.poster} target="_blank" rel="noopener noreferrer">{event.posterLabel}</a>}
        </div>
      </section>
  )
}
