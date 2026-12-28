'use client'

import type { Locale } from '@/lib/i18n/config'
import { useNewYearActive } from '@/components/new-year-menu-visibility'

export function HomeHeroPicture({ alt, initialActive, locale }: { alt: string; initialActive: boolean; locale: Locale }) {
  const seasonal = useNewYearActive(initialActive)
  const prefix = seasonal ? '/images/hero-reveillon-nuit-v2' : '/images/hero-salle'
  const illustration = locale === 'fr' ? 'Illustration d’ambiance retouchée' : 'Edited atmosphere illustration'
  return (
    <>
    <picture style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', margin: 0 }}>
      <source media="(min-width: 769px)" srcSet={`${prefix}-640.avif`} type="image/avif" />
      <source media="(min-width: 769px)" srcSet={`${prefix}-640.webp`} type="image/webp" />
      <source media="(max-width: 768px)" srcSet={`${prefix}-480.avif`} type="image/avif" />
      <source media="(max-width: 768px)" srcSet={`${prefix}-480.webp`} type="image/webp" />
      <img className={seasonal ? 'hero-image hero-image--reveillon' : 'hero-image'}
        src={`${prefix}-480.avif`} alt={seasonal ? illustration : alt} width={480} height={seasonal ? 534 : 320} sizes="100vw"
        fetchPriority="high" loading="eager" decoding="async"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: seasonal ? 'center 30%' : 'center' }} />
    </picture>
    {seasonal && <small className="hero-illustration-note" lang={locale === 'fr' ? 'fr' : 'en'}>{illustration}</small>}
    </>
  )
}
