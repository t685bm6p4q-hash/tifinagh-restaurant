import type { Metadata } from 'next'
import type { Locale } from './config'
import { getDictionary } from './get-locale'
import { languageAlternatesForPath } from './language-alternates'
import { localeHref } from './locale-path'
import type { Dictionary, SeoPageCopy } from './types'
import { restaurant, siteUrl } from '@/lib/seo'

export type SeoPageId = keyof Dictionary['seo']['pages']

export const seoPagePaths: Record<SeoPageId, string> = {
  home: '/',
  carte: '/carte',
  carteBoissons: '/carte/boissons',
  menuDuJour: '/menu-du-jour',
  contact: '/contact',
  mentionsLegales: '/mentions-legales',
  galerie: '/galerie',
  privatisation: '/privatisation',
  autourDeNous: '/autour-de-nous',
  reservation: '/reservation',
  restaurantMontmartre: '/restaurant-montmartre',
  restaurantPigalle: '/restaurant-pigalle',
  restaurantPlaceDeClichy: '/restaurant-place-de-clichy',
}

const openGraphLocale: Record<Locale, string> = {
  fr: 'fr_FR',
  en: 'en_GB',
  es: 'es_ES',
  it: 'it_IT',
  zh: 'zh_CN',
  de: 'de_DE',
  pt: 'pt_PT',
  ru: 'ru_RU',
  sv: 'sv_SE',
  ja: 'ja_JP',
  ko: 'ko_KR',
  ar: 'ar_SA',
  zgh: 'fr_FR',
}

function formatDocumentTitle(dictionary: Dictionary, pageId: SeoPageId): string {
  const page = dictionary.seo.pages[pageId]
  if (pageId === 'home') return page.title
  return dictionary.seo.site.titleTemplate.replace('%s', page.title)
}

function buildSocialMetadata(
  locale: Locale,
  page: SeoPageCopy,
  canonical: string,
  documentTitle: string,
  imageAlt: string,
  image: { url: string; width: number; height: number; type?: string } = restaurant.ogImage,
): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      type: 'website',
      locale: openGraphLocale[locale],
      url: canonical,
      siteName: restaurant.name,
      title: documentTitle,
      description: page.description,
      images: [{ ...image, alt: imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: documentTitle,
      description: page.description,
      images: [image.url],
    },
  }
}

/** Canonique par locale (/en, /de, … ; français sans préfixe). */
export function buildSiteMetadata(locale: Locale): Metadata {
  const dictionary = getDictionary(locale)
  const site = dictionary.seo.site
  const canonical = new URL(localeHref('/', locale), siteUrl).href

  return {
    metadataBase: new URL(siteUrl),
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
        { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    title: {
      default: site.defaultTitle,
      template: site.titleTemplate,
    },
    description: site.description,
    alternates: {
      canonical,
      languages: languageAlternatesForPath('/'),
    },
    openGraph: {
      type: 'website',
      locale: openGraphLocale[locale],
      url: canonical,
      siteName: restaurant.name,
      title: site.defaultTitle,
      description: site.ogDescription,
      images: [{ ...restaurant.ogImage, alt: site.ogImageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: site.twitterTitle,
      description: site.twitterDescription,
      images: [restaurant.ogImage.url],
    },
    robots:
      process.env.VERCEL_ENV === 'preview'
        ? { index: false, follow: false }
        : {
            index: true,
            follow: true,
            googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
          },
  }
}

export function buildPageMetadata(
  pageId: SeoPageId,
  locale: Locale,
  extra?: Metadata,
  options?: { description?: string },
): Metadata {
  const dictionary = getDictionary(locale)
  const page = dictionary.seo.pages[pageId]
  const description = options?.description ?? page.description
  const canonical = new URL(localeHref(seoPagePaths[pageId], locale), siteUrl).href
  const documentTitle = formatDocumentTitle(dictionary, pageId)
  const homeTerrace = pageId === 'home' && (locale === 'fr' || locale === 'en')
  // Photo réellement visible en fond du hero (pas d'affiche événementielle).
  const socialImage = homeTerrace
    ? { url: new URL('/images/tifinagh-terrasse-og-v1.jpg', siteUrl).href, width: 960, height: 640, type: 'image/jpeg' }
    : restaurant.ogImage
  const socialAlt = homeTerrace
    ? (locale === 'fr' ? 'Terrasse du bistrot Tifinagh à Montmartre' : 'Terrace of Tifinagh bistro in Montmartre')
    : dictionary.seo.site.ogImageAlt

  return {
    title: pageId === 'home' ? { absolute: page.title } : page.title,
    description,
    alternates: {
      canonical,
      languages: languageAlternatesForPath(seoPagePaths[pageId]),
    },
    ...buildSocialMetadata(
      locale,
      { ...page, description },
      canonical,
      documentTitle,
      socialAlt,
      socialImage,
    ),
    ...extra,
  }
}
