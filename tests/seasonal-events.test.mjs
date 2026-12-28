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


it('le filet continu conserve un départ lumineux aligné dans ses 21 phases', async () => {
  const base = new URL('../public/images/events/', import.meta.url)
  for (const [mode, width, height] of [['desktop', 39, 220], ['mobile', 32, 255]]) {
    const file = fileURLToPath(new URL(`tifinagh-champagne-filet-continu-${mode}-light-v4.webp`, base))
    const meta = await sharp(file, { animated: true }).metadata()
    assert.equal(meta.width, width)
    assert.equal(meta.pageHeight, height)
    assert.equal(meta.pages, 21)
    assert.equal(meta.delay.reduce((sum, value) => sum + value, 0), 1260)
    assert.ok((await stat(file)).size < 90_000)
    const { data } = await sharp(file, { animated: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    for (let frame = 0; frame < 21; frame++) {
      let sum = 0, weightedX = 0
      for (let x = 0; x < width; x++) {
        const offset = (frame * height * width + x) * 4
        const luminance = .3 * data[offset] + .6 * data[offset + 1] + .1 * data[offset + 2]
        const weight = data[offset + 3] * Math.max(0, (luminance - 70) / 185)
        sum += weight
        weightedX += x * weight
      }
      assert.ok(sum > 250, `départ visible ${mode} frame ${frame}`)
      assert.ok(Math.abs((weightedX / sum + .5) * 47 / width - .5 - 24) < 1, `départ aligné ${mode} frame ${frame}`)
    }
  }
})
