import assert from 'node:assert/strict'
import { it } from 'node:test'
import {
  createAdminUploadToken, isAdminAuthorized, isAdminAuthorizedForMenuUpload, setAdminAuthCookies,
} from '../lib/admin-auth.ts'

it('préserve Basic, cookie HttpOnly et secours de formulaire, sans aucun vrai identifiant', () => {
  const previous = process.env.MENU_ADMIN_PASSWORD
  const fixture = 'synthetic-admin-fixture-2026'
  try {
    delete process.env.MENU_ADMIN_PASSWORD
    const base = 'https://www.tifinagh.fr/api/upload-menu'
    const basic = new Request(base, { headers: { authorization: 'Basic ' + Buffer.from('synthetic:' + fixture).toString('base64') } })
    assert.equal(isAdminAuthorized(basic), false)
    process.env.MENU_ADMIN_PASSWORD = fixture
    assert.equal(isAdminAuthorized(basic), true)
    assert.equal(isAdminAuthorized(new Request(base)), false)
    const cookies = new Map()
    setAdminAuthCookies({ cookies: { set: (key, value, options) => cookies.set(key, { value, options }) } }, fixture)
    const session = cookies.get('tifinagh_admin_session')
    assert.equal(session.options.httpOnly, true)
    assert.equal(session.options.sameSite, 'lax')
    assert.equal(isAdminAuthorized(new Request(base, { headers: { cookie: 'tifinagh_admin_session=' + session.value } })), true)
    const form = new FormData()
    form.set('uploadToken', createAdminUploadToken(fixture))
    assert.equal(isAdminAuthorizedForMenuUpload(new Request(base), form), true)
    form.set('uploadToken', 'invalid')
    assert.equal(isAdminAuthorizedForMenuUpload(new Request(base), form), false)
    delete process.env.MENU_ADMIN_PASSWORD
    assert.equal(isAdminAuthorized(new Request(base, { headers: { cookie: 'tifinagh_admin_session=' + session.value } })), false)
  } finally {
    if (previous === undefined) delete process.env.MENU_ADMIN_PASSWORD
    else process.env.MENU_ADMIN_PASSWORD = previous
  }
})
