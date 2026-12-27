import { LocalizedLink } from '@/components/localized-link'
import { Header, Footer, MainContent } from '@/components/site-shell'
import { HomeMealTimesHighlight } from '@/components/home-meal-times-highlight'
import { HomeMenuChoices } from '@/components/home-menu-choices'
import { isNewYearMenuActive } from '@/lib/seasonal-events'
import { HomeNewYearHero, HomeNewYearMenu, HomeNewYearFlute, HomeBourguignon } from '@/components/home-seasonal-specials'
import { TonightStrip } from '@/components/tonight-strip'
import { BookingChannels } from '@/components/booking-channels'
import { SectionHeading } from '@/src/components/molecules/section-heading'
import { ReviewsSection } from '@/src/components/organisms/reviews-section'
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  ChefHatIcon,
  WineIcon,
} from '@/components/icons'
import { MapEmbedLazy } from '@/components/map-embed-lazy'
import { googleMapsEmbedUrl, googleMapsUrl } from '@/lib/restaurant-data'
import type { Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/types'
import { getUxExtra, localizeMenu, localizeTestimonials } from '@/lib/i18n'

type HomeTemplateProps = {
  locale: Locale
  dictionary: Dictionary
}

export function HomeTemplate({ locale, dictionary }: HomeTemplateProps) {
  const ux = getUxExtra(locale)
  const menu = localizeMenu(dictionary)
  const reviews = localizeTestimonials(dictionary)


  return (
    <>
      <Header initialNewYearActive={isNewYearMenuActive()} />
      <MainContent>

        {/* ── Hero (LCP) — avant le bandeau info pour decouverte HTML prioritaire ── */}
        <section
          className="hero"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: '#17211d',
            display: 'flex',
            alignItems: 'center',
            minHeight: '620px',
            padding: '80px 7vw',
          }}
        >
          <picture
            style={{
              position: 'absolute',
              inset: 0,
              display: 'block',
              width: '100%',
              height: '100%',
              margin: 0,
            }}
          >
            <source media="(min-width: 769px)" srcSet="/images/hero-salle-640.avif" type="image/avif" />
            <source media="(min-width: 769px)" srcSet="/images/hero-salle-640.webp" type="image/webp" />
            <source media="(max-width: 768px)" srcSet="/images/hero-salle-480.avif" type="image/avif" />
            <source media="(max-width: 768px)" srcSet="/images/hero-salle-480.webp" type="image/webp" />
            <img
              className="hero-image"
              src="/images/hero-salle-480.avif"
              alt={dictionary.home.heroImageAlt}
              width={480}
              height={320}
              sizes="100vw"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
              }}
            />
          </picture>
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow">{dictionary.home.heroEyebrow}</p>
            <h1>
              {dictionary.home.heroTitle}<br />
              <em>{dictionary.home.heroTitleEm}</em>
            </h1>
            <p className="hero-copy">
              {dictionary.home.heroCopy}
            </p>
            <HomeMealTimesHighlight copy={dictionary.home} locale={locale} />
            <div className="actions">
              <HomeNewYearFlute />
              <LocalizedLink className="button button-primary hero-reserve-cta" href="/reservation" locale={locale} prefetch={false}>
                <CalendarDaysIcon size={16} />
                {dictionary.home.bookTable}
              </LocalizedLink>
            </div>
          </div>
          <HomeNewYearHero locale={locale} />
        </section>

        <TonightStrip />

        {/* ── L'esprit Tifinagh ─────────────────────────── */}
        <section className="story section">
          <div className="story-image">
            <picture>
              <source
                media="(max-width: 900px)"
                srcSet="/images/tifinagh-dish-400.avif"
                type="image/avif"
              />
              <source
                media="(max-width: 900px)"
                srcSet="/images/tifinagh-dish-400.webp"
                type="image/webp"
              />
              <source media="(min-width: 901px)" srcSet="/images/tifinagh-dish.webp" type="image/webp" />
              <img
                src="/images/tifinagh-dish-400.webp"
                alt={dictionary.home.dishAlt}
                width={400}
                height={400}
                sizes="(max-width: 900px) 100vw, 50vw"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
          <div className="story-copy">
            <p className="eyebrow">{dictionary.home.storyEyebrow}</p>
            <h2>{dictionary.home.storyTitle}</h2>
            <p>
              {dictionary.home.storyP1}
            </p>
            <p>
              {dictionary.home.storyP2}
            </p>
            <div className="feature-list">
              <div>
                <ChefHatIcon size={20} />
                <strong>{dictionary.home.homemadeTitle}</strong>
                <span>{dictionary.home.homemadeText}</span>
              </div>
              <div>
                <WineIcon size={20} />
                <strong>{dictionary.home.wineTitle}</strong>
                <span>{dictionary.home.wineText}</span>
              </div>
            </div>
          </div>
        </section>

        <HomeBourguignon locale={locale} />
        <HomeNewYearMenu locale={locale} />

        {/* ── Bandeau Carte ─────────────────────────────── */}
        <section className="home-banner">
          <div className="home-banner-overlay">
            <div className="home-banner-content">
              <h2>{dictionary.home.menuChoicesTitle}</h2>
              <HomeMenuChoices copy={dictionary.home} locale={locale} variant="banner" />
            </div>
          </div>
        </section>

        {/* ── Carte complète ────────────────────────── */}
        <section className="menu-preview section section-dark">
          <SectionHeading
            eyebrow={dictionary.home.menuEyebrow}
            title={dictionary.home.menuTitle}
            text={dictionary.home.menuText}
          />
          <figure className="menu-heading-photo">
            <img src="/images/tifinagh-foie-gras-carte.webp" alt={locale === 'fr' ? 'Foie gras du Tifinagh et toasts' : 'Tifinagh foie gras and toast'} width={1052} height={452} loading="lazy" decoding="async" />
          </figure>
          <div className="menu-columns">
            {menu.map((section, index) => (
              <div className="menu-group" key={section.title}>
                <h3>{section.title}</h3>
                <div className="menu-group-items">
                  {section.items.map((item) => (
                    <div className="menu-item" key={item.name}>
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.description}</span>
                      </div>
                      <b>{item.price}</b>
                    </div>
                  ))}
                </div>
                {index === 1 && (
                  <figure className="menu-main-photo">
                    <img src="/images/tifinagh-bandeau-panna-retouche-mobile-v1.webp" width={840} height={336}
                      alt={locale === 'fr' ? 'Panna cotta aux fruits rouges au Tifinagh' : 'Tifinagh red berry panna cotta'} loading="lazy" decoding="async" />
                  </figure>
                )}
              </div>
            ))}
          </div>
          <HomeMenuChoices copy={dictionary.home} locale={locale} variant="section" />
        </section>

        {/* ── Avis clients ──────────────────────────────── */}
        <ReviewsSection reviews={reviews} />

        <figure className="home-photo-band">
          <img src="/images/tifinagh-bandeau-salle.webp" width={1000} height={220}
            alt={locale === 'fr' ? 'Salle du Tifinagh avec banquettes rouges et tables dressées' : 'Tifinagh dining room with red banquettes and set tables'} loading="lazy" decoding="async" />
        </figure>

        {/* ── Réservation ───────────────────────────────── */}
        <section className="reservation-banner section">
          <div>
            <CalendarDaysIcon size={24} />
            <p className="eyebrow">{dictionary.home.reserveEyebrow}</p>
            <h2>{dictionary.home.reserveTitle}</h2>
            <p>
              {dictionary.home.reserveText}
            </p>
            <BookingChannels title={dictionary.booking.title} />
          </div>
        </section>

        {/* ── Plan ──────────────────────────────────────── */}
        <section className="map-section section">
          <div className="map-section-copy">
            <p className="eyebrow">{dictionary.home.mapEyebrow}</p>
            <h2>{dictionary.home.mapTitle}</h2>
            <p className="map-section-lead">{dictionary.home.mapText}</p>
            <p className="map-section-address">
              <span className="map-section-address-label">{dictionary.contact.address}</span>
              <a
                className="contact-address-link"
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                17 Av. Rachel
                <br />
                75018 Paris
              </a>
            </p>
            <a
              className="map-section-cta text-link"
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {dictionary.common.directions} <ArrowRightIcon size={14} />
            </a>
          </div>
          <div className="map-section-map map-frame">
            <MapEmbedLazy
              embedUrl={googleMapsEmbedUrl}
              iframeTitle={dictionary.home.mapAria}
              loadLabel={ux.mapLoadInteractive}
              previewAlt={ux.mapPreviewAlt}
            />
          </div>
        </section>

      </MainContent>
      <Footer />
    </>
  )
}
