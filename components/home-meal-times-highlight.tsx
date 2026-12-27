import { LocalizedLink } from '@/components/localized-link'
import { NewYearMenuVisibility } from '@/components/new-year-menu-visibility'
import { isNewYearMenuActive, seasonalEvents, seasonalLocale } from '@/lib/seasonal-events'
import type { Locale } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n/types'

type HomeMealTimesCopy = Pick<
  Dictionary['home'],
  'mealTimesTitle' | 'mealTimesLunch' | 'mealTimesEvening' | 'mealTimesCta'
>

export function HomeMealTimesHighlight({
  copy,
  locale,
}: {
  copy: HomeMealTimesCopy
  locale: Locale
}) {
  const daily = (
    <div className="hero-meal-times" aria-label={copy.mealTimesTitle}>
      <p className="hero-meal-times-title">{copy.mealTimesTitle}</p>
      <ul className="hero-meal-times-list">
        <li className="hero-meal-times-item hero-meal-times-item--lunch">{copy.mealTimesLunch}</li>
        <li className="hero-meal-times-item hero-meal-times-item--evening">{copy.mealTimesEvening}</li>
      </ul>
      <LocalizedLink className="hero-meal-times-link" href="/menu-du-jour" locale={locale} prefetch={false}>
        {copy.mealTimesCta}
      </LocalizedLink>
    </div>
  )
  const eventLocale = seasonalLocale(locale)
  const event = seasonalEvents[eventLocale].newYear
  const compactPrice = eventLocale === 'fr' ? event.price.replace(' / personne', ' / pers.') : event.price.replace(' per person', ' / person')
  const cartoucheDrinks = eventLocale === 'fr'
    ? event.drinks.replace('Eau minérale plate ou gazeuse incluse', 'Eau plate ou eau gazeuse incluse')
    : event.drinks.replace('Still or sparkling mineral water included', 'Still or sparkling water included')
  return (
    <NewYearMenuVisibility initialActive={isNewYearMenuActive()} fallback={daily}>
      <div className="hero-meal-times hero-meal-times--new-year" lang={eventLocale} dir="ltr" aria-label={event.title}>
        <p className="hero-meal-times-title hero-meal-times-event-title">
          <span>{event.title}</span>
        </p>
        <ul className="hero-meal-times-list">
          <li className="hero-meal-times-item"><strong className="hero-meal-times-event-price">
            <span aria-hidden="true">{event.date} · {compactPrice}</span>
            <span className="sr-only">{event.date} · {event.price}</span>
          </strong></li>
          <li className="hero-meal-times-item">{cartoucheDrinks}</li>
        </ul>
        <a className="hero-meal-times-link" href="#menu-reveillon">{event.discover}</a>
      </div>
    </NewYearMenuVisibility>
  )
}
