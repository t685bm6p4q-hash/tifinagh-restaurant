import sharp from 'sharp'

/** Le WebP déjà préparé par le navigateur est décodé pour validation, jamais réencodé. */
export async function validateOptimizedMenuWebp(bytes: Buffer, maxPixels: number): Promise<boolean> {
  try {
    const image = sharp(bytes, { limitInputPixels: maxPixels, failOn: 'warning' })
    const meta = await image.metadata()
    if (meta.format !== 'webp' || !meta.width || !meta.height ||
      meta.width * meta.height > maxPixels || (meta.pages ?? 1) !== 1) return false
    // Un en-tête RIFF correct ne garantit pas que l'image entière peut être décodée.
    await image.stats()
    return true
  } catch {
    return false
  }
}
