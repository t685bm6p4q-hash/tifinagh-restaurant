import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import sharp from 'sharp'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { isNewYearMenuActive, NEW_YEAR_MENU_END, seasonalEvents, seasonalLocale } from '../lib/seasonal-events.ts'

describe('seasonal home promotions', () => {
  it('retire le réveillon exactement à 02h00 heure de Paris', () => {
    assert.equal(NEW_YEAR_MENU_END, Date.parse('2027-01-01T01:00:00Z'))
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END - 1), true)
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END), false)
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END + 1), false)
  })
  it('affiche le français uniquement en FR, l’anglais dans les 12 autres locales', () => {
    assert.equal(seasonalLocale('fr'), 'fr')
    for (const locale of ['en','es','it','zh','de','pt','ru','sv','ja','ko','ar','zgh']) assert.equal(seasonalLocale(locale), 'en')
  })
  it('synchronise prix, neuf choix par langue et rendez-vous du mercredi', () => {
    const fr=seasonalEvents.fr, en=seasonalEvents.en
    assert.match(fr.newYear.price,/65/)
    assert.match(en.newYear.price,/65/)
    assert.equal(fr.newYear.courses.flatMap(c=>c.items).length,9)
    assert.equal(en.newYear.courses.flatMap(c=>c.items).length,9)
    assert.match(fr.bourguignon.title,/mercredis/)
    assert.match(en.bourguignon.title,/Wednesdays/)
    assert.match(fr.bourguignon.intro,/Chaque mercredi/)
    assert.match(en.bourguignon.intro,/Every Wednesday/)
    assert.match(fr.bourguignon.poster,/mercredi/)
    assert.match(en.bourguignon.poster,/wednesday/)
    assert.match(fr.bourguignon.dishes[0],/végétarienne/)
    assert.match(en.bourguignon.dishes[0],/vegetarian/)
  })
})

it('conserve le ratio réel, le format Story et le budget des nouvelles affiches', async () => {
  for (const locale of ['fr', 'en']) {
    const { newYear, bourguignon } = seasonalEvents[locale]
    for (const event of [newYear, bourguignon]) {
      const file = new URL('../public' + event.poster, import.meta.url)
      const metadata = await sharp(fileURLToPath(file)).metadata()
      assert.equal(metadata.width, event.posterWidth)
      assert.equal(metadata.height, event.posterHeight)
      assert.ok((await stat(file)).size < 165_000)
    }
    assert.equal(bourguignon.posterWidth * 16, bourguignon.posterHeight * 9)
    assert.equal(newYear.posterWidth * 16, newYear.posterHeight * 9)
  }
})
it('les deux overlays source ont les mêmes 21 images et cadence de 1,26 seconde', async () => {
  const base = new URL('../public/images/events/', import.meta.url)
  const filet = await sharp(fileURLToPath(new URL('tifinagh-champagne-filet-reel-v3.webp', base)), { animated: true }).metadata()
  const liquide = await sharp(fileURLToPath(new URL('tifinagh-champagne-liquide-compact-v3.webp', base)), { animated: true }).metadata()
  const prolongement = await sharp(fileURLToPath(new URL('tifinagh-champagne-filet-prolonge-v3.webp', base)), { animated: true }).metadata()
  assert.equal(prolongement.pages, 21)
  assert.deepEqual(prolongement.delay, filet.delay)
  assert.equal(filet.pages, 21)
  assert.equal(liquide.pages, 21)
  assert.deepEqual(filet.delay, liquide.delay)
  assert.equal(filet.delay.reduce((sum, duration) => sum + duration, 0), 1260)
})
