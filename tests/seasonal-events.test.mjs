import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isNewYearMenuActive, NEW_YEAR_MENU_END, seasonalEvents, supportsSeasonalEvents } from '../lib/seasonal-events.ts'

describe('seasonal home promotions', () => {
  it('retire le réveillon exactement à 02h00 heure de Paris', () => {
    assert.equal(NEW_YEAR_MENU_END, Date.parse('2027-01-01T01:00:00Z'))
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END - 1), true)
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END), false)
    assert.equal(isNewYearMenuActive(NEW_YEAR_MENU_END + 1), false)
  })
  it('ne modifie pas les 11 langues sans affiche validée', () => {
    assert.equal(supportsSeasonalEvents('fr'), true)
    assert.equal(supportsSeasonalEvents('en'), true)
    for (const locale of ['es','it','zh','de','pt','ru','sv','ja','ko','ar','zgh']) assert.equal(supportsSeasonalEvents(locale), false)
  })
  it('synchronise prix, neuf choix par langue et rendez-vous du mardi', () => {
    const fr=seasonalEvents.fr, en=seasonalEvents.en
    assert.match(fr.newYear.price,/65/)
    assert.match(en.newYear.price,/65/)
    assert.equal(fr.newYear.courses.flatMap(c=>c.items).length,9)
    assert.equal(en.newYear.courses.flatMap(c=>c.items).length,9)
    assert.match(fr.bourguignon.title,/mardis/)
    assert.match(en.bourguignon.title,/Tuesdays/)
    assert.match(fr.bourguignon.dishes[0],/végétarienne/)
    assert.match(en.bourguignon.dishes[0],/vegetarian/)
  })
})
