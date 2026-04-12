// Adapters that normalize backend API responses into the shape used by mock data,
// so components stay agnostic to the data source.

const BADGE_MAP = {
  NEW: 'New',
  SALE: 'Sale',
  HOT: 'Hot',
}

function toNumber(v) {
  if (v === null || v === undefined) return null
  const n = typeof v === 'string' ? parseFloat(v) : v
  return Number.isNaN(n) ? null : n
}

function pickPrimaryImageUrl(images) {
  if (!Array.isArray(images) || images.length === 0) return ''
  const primary = images.find(img => img.isPrimary) || images[0]
  return primary?.url || ''
}

function imageUrls(images) {
  if (!Array.isArray(images)) return []
  return images.map(img => img?.url).filter(Boolean)
}

function computeRating(reviews) {
  if (!Array.isArray(reviews) || reviews.length === 0) return 0
  const sum = reviews.reduce((acc, r) => acc + (r?.rating || 0), 0)
  return Math.round((sum / reviews.length) * 10) / 10
}

export function adaptProduct(p) {
  if (!p || typeof p !== 'object') return p
  const reviewsArr = Array.isArray(p.reviews) ? p.reviews : []
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || '',
    price: toNumber(p.price) ?? 0,
    originalPrice: toNumber(p.originalPrice),
    category: p.category?.slug || p.categoryId || '',
    brand: p.brand?.name || '',
    image: pickPrimaryImageUrl(p.images),
    images: imageUrls(p.images),
    badge: p.badge ? (BADGE_MAP[p.badge] || p.badge) : null,
    rating: computeRating(reviewsArr),
    reviews: reviewsArr.length,
    inStock: typeof p.stock === 'number' ? p.stock > 0 : true,
    features: Array.isArray(p.features) ? p.features.map(f => f?.name).filter(Boolean) : [],
  }
}

export function adaptCategory(c) {
  if (!c || typeof c !== 'object') return c
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon || '',
    image: c.imageUrl || '',
    count: Array.isArray(c.products) ? c.products.length : 0,
  }
}

export function adaptBrand(b) {
  if (!b || typeof b !== 'object') return { id: b, name: b }
  return {
    id: b.id,
    name: b.name,
    slug: b.slug,
    logoUrl: b.logoUrl || '',
  }
}

// Backend Deal has products: DealProduct[]. Each DealProduct holds the actual
// product + a dealPrice. The frontend DealsSection expects a flat product-like
// item with `dealEnd`, so we flatten: one card per DealProduct.
export function adaptDeal(d) {
  if (!d || typeof d !== 'object') return []
  const dealEnd = d.endDate ? new Date(d.endDate) : null
  const items = Array.isArray(d.products) ? d.products : []
  return items
    .map(dp => {
      if (!dp?.product) return null
      const product = adaptProduct(dp.product)
      const dealPrice = toNumber(dp.dealPrice)
      return {
        ...product,
        // Use the discounted deal price; fall back to product's own price.
        price: dealPrice ?? product.price,
        // Treat the original product price as the strikethrough price.
        originalPrice: dealPrice != null ? product.price : product.originalPrice,
        dealEnd,
        dealId: d.id,
      }
    })
    .filter(Boolean)
}

export function adaptProducts(list) {
  return Array.isArray(list) ? list.map(adaptProduct) : []
}
export function adaptCategories(list) {
  return Array.isArray(list) ? list.map(adaptCategory) : []
}
export function adaptBrands(list) {
  return Array.isArray(list) ? list.map(adaptBrand) : []
}
export function adaptDeals(list) {
  return Array.isArray(list) ? list.flatMap(adaptDeal) : []
}
