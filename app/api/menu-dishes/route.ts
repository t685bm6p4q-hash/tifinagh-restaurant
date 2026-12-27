import type { NextRequest } from 'next/server'
import { adminBodyError, adminJson, boundedAdminBody, checkAdminWrite } from '@/lib/admin-write-guards'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { revalidateMenuPublicCache } from '@/lib/menu-public-cache'
import { getMenuDishes, saveMenuDishes } from '@/lib/menu-dishes'
import { MAX_MENU_DISHES_CHARS, normalizeMenuDishesText } from '@/lib/menu-dishes-format'

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return adminJson({ error: 'Non autorisé' }, { status: 401 })
  }
  return adminJson(await getMenuDishes())
}

export async function POST(request: NextRequest) {
  // JSON peut échapper chacun des caractères UTF-16 (6 octets), avec marge pour les champs.
  const maxBytes = MAX_MENU_DISHES_CHARS * 6 + 1024
  const allowed = checkAdminWrite(request, 'application/json', maxBytes)
  if (!allowed.ok) return adminJson({ error: allowed.error }, { status: allowed.status })
  if (!isAdminAuthorized(request)) {
    return adminJson({ error: 'Non autorisé' }, { status: 401 })
  }

  let payload: unknown
  try {
    payload = await boundedAdminBody(request, maxBytes).json()
  } catch (error: unknown) {
    const invalid = adminBodyError(error)
    return adminJson({ error: invalid.error }, { status: invalid.status })
  }

  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
  const variant = record.variant === 'en' ? 'en' : record.variant === 'fr' ? 'fr' : null
  if (!variant) {
    return adminJson({ error: 'Langue invalide' }, { status: 400 })
  }

  const text = normalizeMenuDishesText(record.text)
  if (text === null) {
    return adminJson(
      { error: `Texte trop long (${MAX_MENU_DISHES_CHARS} caractères maximum)` },
      { status: 400 },
    )
  }

  try {
    const saved = await saveMenuDishes(variant, text)
    revalidateMenuPublicCache()
    return adminJson({ success: true, ...saved })
  } catch {
    console.error('Erreur enregistrement plats du jour')
    return adminJson({ error: "Erreur lors de l'enregistrement du texte" }, { status: 500 })
  }
}
