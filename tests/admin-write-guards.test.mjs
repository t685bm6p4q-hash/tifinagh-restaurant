import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { adminBodyError, adminJson, boundedAdminBody, checkAdminWrite } from '../lib/admin-write-guards.ts'
import { validateOptimizedMenuWebp } from '../lib/validate-menu-webp.ts'
import sharp from 'sharp'

const url = 'https://www.tifinagh.fr/api/upload-menu'
const form = () => {
  const value = new FormData()
  value.append('variant', 'fr')
  value.append('file', new Blob(['fixture'], { type: 'image/webp' }), 'fixture.webp')
  return value
}
const req = (headers = {}, requestUrl = url) => new Request(requestUrl, { method: 'POST', headers, body: form() })

describe('écritures admin', () => {
  it('accepte les requêtes navigateur same-origin et les clients sans Origin', () => {
    for (const request of [req({ origin: 'https://www.tifinagh.fr', 'sec-fetch-site': 'same-origin' }), req(),
      req({ origin: 'https://www.tifinagh.fr', host: 'www.tifinagh.fr' }, 'http://localhost:3000/api/upload-menu'),
      req({ origin: 'http://localhost:3000' }, 'http://localhost:3000/api/upload-menu'),
      req({ origin: 'http://127.0.0.1:4297', host: '127.0.0.1:4297' }, 'http://localhost:4297/api/upload-menu')]) {
      assert.deepEqual(checkAdminWrite(request, 'multipart/form-data', 1024), { ok: true })
    }
  })
  it('refuse les origines étrangères, nulles et les sites voisins avant lecture du corps', () => {
    for (const headers of [{ origin: 'https://example.net' }, { origin: 'null' },
      { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'same-site' },
      { origin: 'https://www.tifinagh.fr.example.net' }]) {
      const request = req(headers)
      assert.equal(checkAdminWrite(request, 'multipart/form-data', 1024).status, 403)
      assert.equal(request.bodyUsed, false)
    }
  })
  it('refuse un Host voisin ou un protocole différent même derrière un proxy', () => {
    for (const origin of ['http://127.0.0.1:4298','https://127.0.0.1:4297','http://127.0.0.1:4297.example.net']) {
      const request = req({ origin, host: '127.0.0.1:4297' }, 'http://localhost:4297/api/upload-menu')
      assert.equal(checkAdminWrite(request, 'multipart/form-data', 1024).status, 403)
    }
  })
  it('refuse type incorrect et longueur excessive avant lecture', () => {
    assert.equal(checkAdminWrite(req({ 'content-type': 'text/plain' }), 'multipart/form-data', 1024).status, 415)
    assert.equal(checkAdminWrite(req({ 'content-length': '1025' }), 'multipart/form-data', 1024).status, 413)
    assert.equal(checkAdminWrite(req({ 'content-length': '-1' }), 'multipart/form-data', 1024).status, 400)
  })
  it('accepte le multipart réellement envoyé sans Content-Length', async () => {
    const request = req()
    const parsed = await boundedAdminBody(request, 1024).formData()
    assert.equal(parsed.get('variant'), 'fr')
    assert.equal(await parsed.get('file').text(), 'fixture')
  })
  it('plafonne le corps sans longueur annoncée et renvoie 413', async () => {
    const request = new Request(url, { method: 'POST', body: 'x'.repeat(1025), headers: { 'content-type': 'application/json' } })
    assert.deepEqual(checkAdminWrite(request, 'application/json', 1024), { ok: true })
    await assert.rejects(boundedAdminBody(request, 1024).json(), error => adminBodyError(error).status === 413)
  })
  it('refuse JSON invalide en 400 et interdit le cache admin', async () => {
    const request = new Request(url, { method: 'POST', body: '{', headers: { 'content-type': 'application/json' } })
    await assert.rejects(boundedAdminBody(request, 1024).json(), error => adminBodyError(error).status === 400)
    assert.equal(adminJson({ ok: true }).headers.get('cache-control'), 'no-store')
    assert.equal(adminJson({ ok: true }).headers.get('vercel-cdn-cache-control'), 'no-store')
  })
  it('accepte une véritable image WebP, intacte, et rejette fausse image et dimensions excessives', async () => {
    const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#ffffff' } }).webp().toBuffer()
    const before = Buffer.from(image)
    assert.equal(await validateOptimizedMenuWebp(image, 64), true)
    assert.deepEqual(image, before)
    assert.equal(await validateOptimizedMenuWebp(image, 63), false)
    assert.equal(await validateOptimizedMenuWebp(Buffer.from('RIFFxxxxWEBP'), 64), false)
    assert.equal(await validateOptimizedMenuWebp(image.subarray(0, 20), 64), false)
  })
})

it('accepte un WebP factice de 1 Mio dans un formulaire multipart, avec la marge prévue', async () => {
  const value = new FormData()
  value.append('variant', 'en')
  value.append('uploadToken', 'synthetic-only')
  value.append('file', new Blob([new Uint8Array(1024 * 1024)], { type: 'image/webp' }), 'fixture.webp')
  const request = new Request(url, { method: 'POST', body: value })
  const maxBytes = 1024 * 1024 + 64 * 1024
  assert.deepEqual(checkAdminWrite(request, 'multipart/form-data', maxBytes), { ok: true })
  const parsed = await boundedAdminBody(request, maxBytes).formData()
  assert.equal(parsed.get('file').size, 1024 * 1024)
  assert.equal(parsed.get('variant'), 'en')
})
