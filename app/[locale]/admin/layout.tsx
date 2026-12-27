import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { mintAdminMenuUploadToken } from '@/lib/mint-admin-upload-token'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Administration menu du jour',
  description: 'Espace privé — mise à jour du menu PDF, JPEG ou PNG.',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
}

/** Hors groupe `(site)` : pas de bandeau cookies ni analytics. */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Défense en profondeur : même sans passage par le proxy, aucun écran admin public.
  if (!await mintAdminMenuUploadToken()) notFound()
  return <>{children}</>
}
