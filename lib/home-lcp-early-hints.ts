import type { NextResponse } from 'next/server'

export function isHomeMarketingPath(pathname: string): boolean {
  return pathname === '/'
}

export function getHomeHeroLcpLinks(seasonal: boolean) {
  const prefix = seasonal ? '/images/hero-reveillon-nuit-v2' : '/images/hero-salle'
  return [
    { href: `${prefix}-480.avif`, media: '(max-width: 768px)' },
    { href: `${prefix}-640.avif`, media: '(min-width: 769px)' },
  ] as const
}

/** Preload HTTP Link — déclenché avant le HTML (accueil uniquement). */
export function appendHomeHeroEarlyHints(response: NextResponse, seasonal = false): void {
  for (const { href, media } of getHomeHeroLcpLinks(seasonal)) {
    const mediaHint = seasonal ? `; media="${media}"` : ''
    response.headers.append('Link', `<${href}>; rel=preload; as=image; type=image/avif; fetchpriority=high${mediaHint}`)
  }
}
