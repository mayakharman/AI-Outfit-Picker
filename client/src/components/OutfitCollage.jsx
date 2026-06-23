import { useState } from 'react'
import { CATEGORIES } from '../data/constants'
import { generateOutfitImage } from '../services/productImageService'

// Visual "look" representation. By default this shows a tidy flat-lay grid
// of the per-item product photos (each one already a generated/placeholder
// image — never a crop of the user's original photo). On request it can
// also generate a single combined "full outfit" photo via the same
// text-to-image pipeline.
const ROLE_ORDER = ['outerwear', 'dress', 'top', 'bottom', 'skirt', 'shoes']

export default function OutfitCollage({ items, context }) {
  const ordered = [...items].sort((a, b) => ROLE_ORDER.indexOf(a.category) - ROLE_ORDER.indexOf(b.category))
  const [outfitImage, setOutfitImage] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showCombined, setShowCombined] = useState(false)

  async function handleGenerateCombined() {
    setIsGenerating(true)
    setShowCombined(true)
    const result = await generateOutfitImage(items, context)
    setOutfitImage(result)
    setIsGenerating(false)
  }

  return (
    <div className="collage">
      {showCombined ? (
        <div className="collage__combined">
          {isGenerating ? (
            <div className="item-card__placeholder">
              <span className="item-card__placeholder-icon">⏳</span>
              <span>מייצרת תמונת לוק מאוחדת...</span>
            </div>
          ) : outfitImage?.imageUrl ? (
            <img src={outfitImage.imageUrl} alt="הלוק המלא" />
          ) : (
            <div className="item-card__placeholder">
              <span className="item-card__placeholder-icon">🖼️</span>
              <span>תמונת לוק מאוחדת תיווצר כאן (נדרש חיבור API ליצירת תמונות)</span>
            </div>
          )}
          <button className="btn btn--secondary" onClick={() => setShowCombined(false)}>
            חזרה לתצוגת פריטים
          </button>
        </div>
      ) : (
        <>
          <div className="collage__figure">
            {ordered.map((item) => (
              <div key={item.id} className={`collage__slot collage__slot--${item.category}`}>
                {item.productImageUrl ? (
                  <img src={item.productImageUrl} alt={item.name} />
                ) : (
                  <div className="item-card__placeholder">
                    <span className="item-card__placeholder-icon">
                      {CATEGORIES.find((c) => c.key === item.category)?.icon || '🖼️'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
          <button className="btn btn--secondary" onClick={handleGenerateCombined}>
            ✨ הצג תמונת לוק מאוחדת (AI)
          </button>
        </>
      )}
    </div>
  )
}
