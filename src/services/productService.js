import { config } from '../config'
import { apiFetch } from './api'
import {
  adaptProduct,
  adaptProducts,
  adaptCategories,
  adaptBrands,
  adaptDeals,
} from './adapters'
import {
  products as mockProducts,
  categories as mockCategories,
  deals as mockDeals,
  brands as mockBrands,
  banners as mockBanners,
} from '../data/products'

// Helper to simulate async for mock data (keeps component behavior consistent)
function mockAsync(data) {
  return Promise.resolve(data)
}

// For paginated list endpoints, the backend returns { data: [...], pagination: {...} }
// after the outer { success, message, data } wrapper has been stripped by apiFetch.
function unwrapList(res) {
  if (Array.isArray(res)) return res
  if (res && Array.isArray(res.data)) return res.data
  return []
}

export const productService = {
  getProducts() {
    if (config.useMock) return mockAsync(mockProducts)
    return apiFetch('/products').then(unwrapList).then(adaptProducts)
  },

  getProductBySlug(slug) {
    if (config.useMock) {
      const product = mockProducts.find(p => p.slug === slug)
      return mockAsync(product || null)
    }
    return apiFetch(`/products/${slug}`).then(adaptProduct)
  },

  getCategories() {
    if (config.useMock) return mockAsync(mockCategories)
    return apiFetch('/categories').then(unwrapList).then(adaptCategories)
  },

  getDeals() {
    if (config.useMock) return mockAsync(mockDeals)
    return apiFetch('/deals').then(unwrapList).then(adaptDeals)
  },

  getBrands() {
    if (config.useMock) return mockAsync(mockBrands)
    return apiFetch('/brands').then(unwrapList).then(adaptBrands)
  },

  getBanners() {
    if (config.useMock) return mockAsync(mockBanners)
    return apiFetch('/banners')
  },
}
