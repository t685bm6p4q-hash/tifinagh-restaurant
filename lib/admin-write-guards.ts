/** Défense des écritures admin, sans changer l'authentification existante. */
type AdminWriteError = { ok: false; status: 400 | 403 | 413 | 415; error: string }
type AdminWriteCheck = { ok: true } | AdminWriteError

const CANONICAL_ORIGIN = 'https://www.tifinagh.fr'

/** Pas d'Origin pour certains clients légitimes. Un signal explicite cross-origin est refusé. */
export function checkAdminWrite(request: Request, mediaType: string, maxBytes: number): AdminWriteCheck {
  const site = request.headers.get('sec-fetch-site')?.toLowerCase()
  if (site === 'cross-site' || site === 'same-site') {
    return { ok: false, status: 403, error: 'Origine non autorisée' }
  }

  const origin = request.headers.get('origin')
  if (origin !== null) {
    const expected = new URL(request.url)
    const host = request.headers.get('host')?.toLowerCase()
    // Next peut reconstruire l'URL interne (localhost) ; le Host exact du navigateur
    // reste pertinent. N'accepter ni sous-domaine, ni port différent, ni protocole différent.
    let originFromExactHost = false
    try {
      const parsed = new URL(origin)
      originFromExactHost = parsed.origin === origin && parsed.host === host &&
        parsed.protocol === expected.protocol
    } catch { /* Origin opaque ou invalide. */ }
    const canonicalBehindProxy = origin === CANONICAL_ORIGIN && host === 'www.tifinagh.fr'
    if (origin !== expected.origin && !originFromExactHost && !canonicalBehindProxy) {
      return { ok: false, status: 403, error: 'Origine non autorisée' }
    }
  }

  const contentType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
  if (contentType !== mediaType) {
    return { ok: false, status: 415, error: 'Format de requête non pris en charge' }
  }

  const declared = request.headers.get('content-length')
  if (declared !== null) {
    const length = Number(declared)
    if (!/^\d+$/.test(declared) || !Number.isSafeInteger(length)) {
      return { ok: false, status: 400, error: 'Taille de requête invalide' }
    }
    if (length > maxBytes) {
      return { ok: false, status: 413, error: 'Requête trop volumineuse' }
    }
  }
  return { ok: true }
}

/** Borne réellement les octets lus, y compris si Content-Length n'est pas renseigné. */
export function boundedAdminBody(request: Request, maxBytes: number): Response {
  let total = 0
  const body = request.body?.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      total += chunk.byteLength
      if (total > maxBytes) throw new Error('ADMIN_BODY_TOO_LARGE')
      controller.enqueue(chunk)
    },
  }))
  return new Response(body, {
    headers: { 'Content-Type': request.headers.get('content-type') ?? '' },
  })
}

export function adminBodyError(error: unknown): AdminWriteError {
  if (error instanceof Error && error.message === 'ADMIN_BODY_TOO_LARGE') {
    return { ok: false, status: 413, error: 'Requête trop volumineuse' }
  }
  return { ok: false, status: 400, error: 'Requête invalide' }
}

/** Les réponses admin ne doivent pas être conservées dans un cache partagé ou le navigateur. */
export function adminJson(body: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers)
  headers.set('Cache-Control', 'no-store')
  headers.set('CDN-Cache-Control', 'no-store')
  headers.set('Vercel-CDN-Cache-Control', 'no-store')
  return Response.json(body, { ...init, headers })
}
