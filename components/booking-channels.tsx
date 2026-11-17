'use client'

import {
  googleMapsUrl,
  onlineBookingUrl,
  pagesJaunesUrl,
  phoneDisplay,
  phoneTel,
} from '@/lib/restaurant-data'
import { CalendarDaysIcon } from '@/components/icons'
import { PagesJaunesIcon } from '@/components/pagesjaunes-logo'
import { getUxExtra } from '@/lib/i18n'
import { useSiteDictionary, useSiteLocale } from '@/lib/i18n/site-locale'

const CHIP_ICON_SIZE = 20

function PhoneIcon({ size = CHIP_ICON_SIZE }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}

/** "G" Google en SVG inline — zero requete reseau, zero impact LCP. */
function GoogleGIcon({ size = CHIP_ICON_SIZE }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

type BookingChannelsProps = {
  /** Affiche un titre court au-dessus des boutons. */
  title?: string
  className?: string
}

/**
 * Canaux de réservation (téléphone + en ligne) — 100 % serveur, aucun JS externe.
 */
export function BookingChannels({
  title,
  className = '',
}: BookingChannelsProps) {
  const locale = useSiteLocale()
  const dictionary = useSiteDictionary()
  const ux = getUxExtra(locale)
  const heading = title ?? dictionary.booking.title

  return (
    <div className={`booking-channels ${className}`.trim()}>
      {heading ? <p className="booking-channels-title">{heading}</p> : null}
      <p className="booking-channels-guide">{ux.bookingGuide}</p>
      <div className="booking-channels-row">
        <a className="booking-chip booking-chip-phone" href={phoneTel}>
          <span className="booking-chip-icon" aria-hidden="true">
            <PhoneIcon />
          </span>
          <span className="booking-chip-label">
            {dictionary.booking.call} · {phoneDisplay}
          </span>
        </a>
        <a
          className="booking-chip booking-chip-online"
          href={onlineBookingUrl(locale)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="booking-chip-icon" aria-hidden="true">
            <CalendarDaysIcon size={CHIP_ICON_SIZE} />
          </span>
          <span className="booking-chip-label">{dictionary.booking.online}</span>
        </a>
      </div>
    </div>
  )
}

export function GoogleReviewsBadge() {
  const dictionary = useSiteDictionary()

  return (
    <a
      className="google-reviews-badge"
      href={googleMapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dictionary.home.googleReviewsAria}
    >
      <GoogleGIcon size={18} />
      <span className="google-reviews-badge-text">
        <strong>{dictionary.home.googleReviewsTitle}</strong>
        <span>{dictionary.home.googleReviewsSubtitle}</span>
      </span>
    </a>
  )
}

export function PagesJaunesReviewsBadge() {
  const dictionary = useSiteDictionary()

  return (
    <a
      className="google-reviews-badge pagesjaunes-reviews-badge"
      href={pagesJaunesUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dictionary.home.pagesJaunesReviewsAria}
    >
      <PagesJaunesIcon size={26} variant="wordmark" />
    </a>
  )
}
