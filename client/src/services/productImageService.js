// Generates clean studio product photos. The per-item photo is produced by
// an image-editing model that takes the user's ORIGINAL photo plus the
// detected type/color, and isolates just that garment onto a clean
// background — it never crops pixels out of the photo itself; the backend
// sends the photo to Replicate and gets a brand-new image back. If
// generation isn't available (mock mode, no API key) we show a placeholder;
// if a real attempt fails, we surface a distinct error instead of ever
// falling back to a cutout of the original photo.

const MOCK_MODE = import.meta.env.VITE_MOCK_MODE !== 'false'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

// Confidence threshold below which we mark the item as needing manual fix
// instead of generating a photo for an uncertain detection.
const MIN_CONFIDENCE = 0.65

// Produces a "product photo" for a single detected garment.
export async function generateProductImage(detectedItem, sourceImage) {
  if (detectedItem.confidence < MIN_CONFIDENCE) {
    return {
      productImageUrl: null,
      needsManualFix: true,
      isPlaceholder: false,
      error: `רמת ביטחון נמוכה (${(detectedItem.confidence * 100).toFixed(0)}%) - נדרש תיקון ידני`,
    }
  }

  if (MOCK_MODE) {
    await new Promise((r) => setTimeout(r, 600))
    return { productImageUrl: null, isPlaceholder: true, needsManualFix: false, error: null }
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/generate-product-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: sourceImage,
        type: detectedItem.type,
        color: detectedItem.color,
      }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || `שגיאת שרת (${res.status})`)
    }
    const data = await res.json()
    return { productImageUrl: data.image, isPlaceholder: false, needsManualFix: false, error: null }
  } catch (err) {
    console.warn('Product image generation failed:', err)
    return {
      productImageUrl: null,
      isPlaceholder: false,
      needsManualFix: false,
      error: `יצירת תמונת המוצר נכשלה: ${err.message}`,
    }
  }
}

// Produces a single combined "flat lay" photo of the whole outfit together.
export async function generateOutfitImage(items, context) {
  if (MOCK_MODE) {
    await new Promise((r) => setTimeout(r, 900))
    return { imageUrl: null, isPlaceholder: true }
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/generate-outfit-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({ type: i.type, color: i.color })),
        context,
      }),
    })
    if (!res.ok) throw new Error(`Outfit image generation failed: ${res.status}`)
    const data = await res.json()
    return { imageUrl: data.image, isPlaceholder: false }
  } catch (err) {
    console.warn('Outfit image generation unavailable, showing placeholder:', err)
    return { imageUrl: null, isPlaceholder: true }
  }
}
