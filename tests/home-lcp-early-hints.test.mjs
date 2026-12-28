import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isHomeMarketingPath, getHomeHeroLcpLinks, appendHomeHeroEarlyHints } from '../lib/home-lcp-early-hints.ts'

describe('home LCP early hints', () => {
  it('cible uniquement l’accueil marketing', () => {
    assert.equal(isHomeMarketingPath('/'), true)
    assert.equal(isHomeMarketingPath('/carte'), false)
    assert.equal(isHomeMarketingPath('/en/carte'), false)
  })
})

it('sélectionne uniquement les fonds de saison, puis les fonds habituels', () => {
  const values = []
  const response = { headers: { append: (_name, value) => values.push(value) } }
  assert.deepEqual(getHomeHeroLcpLinks(true).map(link => link.href), ['/images/hero-reveillon-nuit-v2-480.avif', '/images/hero-reveillon-nuit-v2-640.avif'])
  assert.deepEqual(getHomeHeroLcpLinks(false).map(link => link.href), ['/images/hero-salle-480.avif', '/images/hero-salle-640.avif'])
  appendHomeHeroEarlyHints(response, true)
  assert.ok(values.every(value => value.includes('hero-reveillon-nuit-v2') && value.includes('media=')))
  values.length = 0
  appendHomeHeroEarlyHints(response, false)
  assert.ok(values.every(value => value.includes('hero-salle') && !value.includes('hero-reveillon-nuit-v2')))
})
