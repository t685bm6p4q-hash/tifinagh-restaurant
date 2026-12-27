import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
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
