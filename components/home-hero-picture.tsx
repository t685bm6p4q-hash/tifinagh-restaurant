'use client'

import { useNewYearActive } from '@/components/new-year-menu-visibility'

export function HomeHeroPicture({ alt, initialActive }: { alt: string; initialActive: boolean }) {
  const seasonal = useNewYearActive(initialActive)
  const prefix = seasonal ? '/images/hero-reveillon' : '/images/hero-salle'
  return (
    <picture style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', margin: 0 }}>
      <source media="(min-width: 769px)" srcSet={`${prefix}-640.avif`} type="image/avif" />
      <source media="(min-width: 769px)" srcSet={`${prefix}-640.webp`} type="image/webp" />
      <source media="(max-width: 768px)" srcSet={`${prefix}-480.avif`} type="image/avif" />
      <source media="(max-width: 768px)" srcSet={`${prefix}-480.webp`} type="image/webp" />
      <img className={seasonal ? 'hero-image hero-image--reveillon' : 'hero-image'}
        src={`${prefix}-480.avif`} alt={alt} width={480} height={320} sizes="100vw"
        fetchPriority="high" loading="eager" decoding="async"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: seasonal ? 'center 30%' : 'center' }} />
    </picture>
  )
}
