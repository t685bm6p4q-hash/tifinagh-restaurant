import { preload } from 'react-dom'

import { getHomeHeroLcpLinks } from './home-lcp-early-hints'

/** Hint React + `<link rel="preload">` — accueil uniquement, avant le reste du rendu. */
export function preloadHomeHeroLcp(seasonal: boolean): void {
  // En saison, les liens HTML conditionnels par media évitent deux preloads React sans media.
  if (seasonal) return
  for (const { href } of getHomeHeroLcpLinks(false)) {
    preload(href, {
      as: 'image',
      fetchPriority: 'high',
      type: 'image/avif',
    })
  }
}

/** CSS minimal hero — LCP peint sans attendre la feuille globale bloquante. */
export function HomeHeroCriticalCss() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html:
          '.hero{position:relative;overflow:hidden;background:#17211d;display:flex;align-items:center;min-height:620px;padding:80px 7vw}' +
          '.hero picture{position:absolute;inset:0;display:block;width:100%;height:100%;margin:0}' +
          '.hero-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}' +
          '@media(min-width:769px){.hero{min-height:650px;padding:110px 8vw}}',
      }}
    />
  )
}

export function HomeHeroLcpPreloadLinks({ seasonal }: { seasonal: boolean }) {
  return (
    <>
      <HomeHeroCriticalCss />
      {getHomeHeroLcpLinks(seasonal).map(({ href, media }) => (
        <link
          key={href}
          rel="preload"
          as="image"
          href={href}
          type="image/avif"
          media={media}
          fetchPriority="high"
        />
      ))}
    </>
  )
}
