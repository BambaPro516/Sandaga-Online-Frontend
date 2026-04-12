import { useState } from 'react'
import { productService } from '../../services/productService'
import { useApi } from '../../hooks/useApi'
import ProductGrid from '../product/ProductGrid'
import { useLang } from '../../context/LanguageContext'

export default function FeaturedProducts() {
  const { t } = useLang()
  const [activeTab, setActiveTab] = useState('all')
  const { data: products } = useApi(() => productService.getProducts(), [])

  const tabs = [
    { key: 'all', label: t('all') },
    { key: 'new', label: t('newArrivals') },
    { key: 'best', label: t('bestSellers') },
    { key: 'sale', label: t('onSale') },
  ]

  const filtered = (() => {
    if (!products) return []
    switch (activeTab) {
      case 'new': return products.filter(p => p.badge === 'New')
      case 'best': return products.filter(p => p.rating >= 4.7)
      case 'sale': return products.filter(p => p.originalPrice)
      default: return products
    }
  })()

  return (
    <section className="py-10 md:py-16 bg-gray-50 dark:bg-gray-800/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('featuredProducts')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{t('featuredProductsDesc')}</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === key
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <ProductGrid products={filtered} />
      </div>
    </section>
  )
}
