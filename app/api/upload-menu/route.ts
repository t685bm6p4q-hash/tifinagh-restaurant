import { isBlobConfigured } from '@/lib/menu-storage-env'
import type { NextRequest } from 'next/server'
import { adminBodyError, adminJson, boundedAdminBody, checkAdminWrite } from '@/lib/admin-write-guards'
import { isAdminAuthorized, isAdminAuthorizedForMenuUpload } from '@/lib/admin-auth'
import { probeMenuBlobAccess } from '@/lib/menu-blob-access-probe'
import { getMenuStorageOverview } from '@/lib/menu-kind'
import { processMenuUploadFile } from '@/lib/menu-upload-process'
import {
  MAX_MENU_SOURCE_BYTES,
  menuBlobPathname,
  menuPdfApiUrl,
  resolveMenuUploadVariant,
} from '@/lib/menu-pdf'

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return adminJson({ error: 'Non autorisé' }, { status: 401 })
  }

  const { fr, en } = await getMenuStorageOverview()

  if (!isBlobConfigured()) {
    return adminJson({ fr, en, blobPrivateOnlyReady: null })
  }

  const [frAccess, enAccess] = await Promise.all([
    fr.exists ? probeMenuBlobAccess(fr.pathname) : Promise.resolve(null),
    en.exists ? probeMenuBlobAccess(en.pathname) : Promise.resolve(null),
  ])

  const frReady = !fr.exists || frAccess?.privateOnlyReady === true
  const enReady = !en.exists || enAccess?.privateOnlyReady === true

  return adminJson({
    fr,
    en,
    blobPrivateOnlyReady: frReady && enReady,
  })
}

export async function POST(request: NextRequest) {
  // 64 Kio couvrent les en-têtes/champs multipart, en plus du plafond de fichier existant.
  const maxBytes = MAX_MENU_SOURCE_BYTES + 64 * 1024
  const allowed = checkAdminWrite(request, 'multipart/form-data', maxBytes)
  if (!allowed.ok) return adminJson({ error: allowed.error }, { status: allowed.status })

  let formData: FormData
  try {
    formData = await boundedAdminBody(request, maxBytes).formData()
  } catch (error: unknown) {
    const invalid = adminBodyError(error)
    return adminJson({ error: invalid.error }, { status: invalid.status })
  }

  try {

    if (!isAdminAuthorizedForMenuUpload(request, formData)) {
      return adminJson(
        {
          error:
            'Accès refusé : authentification admin requise (MENU_ADMIN_PASSWORD).',
        },
        { status: 401 },
      )
    }

    const resolvedVariant = resolveMenuUploadVariant(
      formData.get('variant'),
      request.nextUrl.searchParams.get('variant'),
    )
    if ('error' in resolvedVariant) {
      return adminJson({ error: resolvedVariant.error }, { status: 400 })
    }
    const { variant } = resolvedVariant
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return adminJson({ error: 'Aucun fichier fourni' }, { status: 400 })
    }

    const result = await processMenuUploadFile(file, variant)
    if (!result.ok) {
      return adminJson({ error: result.error }, { status: result.status })
    }

    const pathname = menuBlobPathname(variant)
    const url = isBlobConfigured() ? menuPdfApiUrl(variant) : `/${pathname}`

    return adminJson({
      success: true,
      message: result.message.replace(/^✅\s*/, ''),
      url,
      variant,
      pathname,
    })
  } catch {
    console.error("Erreur lors de l'upload du menu")
    return adminJson({ error: 'Erreur lors du traitement du fichier' }, { status: 500 })
  }
}
