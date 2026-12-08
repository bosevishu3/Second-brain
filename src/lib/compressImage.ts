/**
 * Shrinks a photo on the phone before saving it:
 * longest side at most `maxSide` pixels, saved as JPEG at `quality`.
 * A 12 MP camera photo (~4 MB) usually ends up around 200–400 KB.
 */
export async function compressImage(
  file: Blob,
  maxSide = 1600,
  quality = 0.8,
): Promise<{ blob: Blob; width: number; height: number }> {
  const source = await loadImage(file)
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height))
  const width = Math.round(source.width * scale)
  const height = Math.round(source.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')
  ctx.fillStyle = '#fff' // JPEG has no transparency; avoid black backgrounds
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(source.image, 0, 0, width, height)
  if ('close' in source.image) source.image.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality),
  )
  if (!blob) throw new Error('Could not compress image')
  return { blob, width, height }
}

type Loaded = { image: ImageBitmap | HTMLImageElement; width: number; height: number }

async function loadImage(file: Blob): Promise<Loaded> {
  try {
    // 'from-image' rotates the photo the right way up using its EXIF data.
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    return { image: bmp, width: bmp.width, height: bmp.height }
  } catch {
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return { image: img, width: img.naturalWidth, height: img.naturalHeight }
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}
