import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { productService } from '../services/productService'
import { useApi } from '../hooks/useApi'
import ProductGrid from '../components/product/ProductGrid'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Seo from '../components/seo/Seo'
import { useLang } from '../context/LanguageContext'

const categoryNameKeys = {
  smartphones: 'smartphones',
  laptops: 'laptops',
  headphones: 'headphones',
  cameras: 'cameras',
  televisions: 'televisions',
  gaming: 'gaming',
  tablets: 'tablets',
  accessories: 'accessories',
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category') || ''
  const { t } = useLang()

  const { data: products, loading } = useApi(() => productService.getProducts(), [])
  const { data: categories } = useApi(() => productService.getCategories(), [])

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')
  const [selectedCategory, setSelectedCategory] = useState(categoryParam)
  const [showFilters, setShowFilters] = useState(false)

  const sortOptions = [
    { value: 'default', label: t('sortDefault') },
    { value: 'price-asc', label: t('sortPriceLow') },
    { value: 'price-desc', label: t('sortPriceHigh') },
    { value: 'rating', label: t('sortTopRated') },
    { value: 'name', label: t('sortNameAZ') },
  ]

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug)
    if (slug) {
      setSearchParams({ category: slug })
    } else {
      setSearchParams({})
    }
  }

  const filtered = useMemo(() => {
    if (!products) return []
    let result = [...products]

    if (selectedCategory) {
      result = result.filter(p => p.category === selectedCategory)
    }
    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      )
    }

    switch (sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break
      case 'price-desc': result.sort((a, b) => b.price - a.price); break
      case 'rating': result.sort((a, b) => b.rating - a.rating); break
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break
    }

    return result
  }, [products, selectedCategory, search, sort])

  const Sidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">{t('search')}</h3>
        <Input
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">{t('categories')}</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => handleCategoryChange('')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !selectedCategory ? 'bg-primary text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {t('allCategories')}
            </button>
          </li>
          {(categories || []).map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => handleCategoryChange(cat.slug)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between ${
                  selectedCategory === cat.slug ? 'bg-primary text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                {categoryNameKeys[cat.slug] ? t(categoryNameKeys[cat.slug]) : cat.name}
                <span className="text-xs opacity-70">({cat.count})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )

  const categoryLabel = selectedCategory
    ? (categoryNameKeys[selectedCategory] ? t(categoryNameKeys[selectedCategory]) : selectedCategory)
    : ''

  return (
    <div className="container mx-auto px-4 py-8">
      <Seo
        title={categoryLabel ? `${categoryLabel} — ${t('shop')}` : t('shop')}
        description={
          categoryLabel
            ? `Découvrez notre sélection ${categoryLabel} chez Sandaga Online, avec livraison au Sénégal.`
            : "Parcourez tous nos produits électroniques : smartphones, ordinateurs, écouteurs, TV, gaming et accessoires. Livraison au Sénégal."
        }
        path="/shop"
      />
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {t('home')} / <span className="text-gray-900 dark:text-white">{t('shop')}</span>
        {selectedCategory && (
          <> / <span className="text-primary">{categoryNameKeys[selectedCategory] ? t(categoryNameKeys[selectedCategory]) : selectedCategory}</span></>
        )}
      </div>

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <Sidebar />
        </aside>

        {/* Main content */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <SlidersHorizontal size={16} /> {t('filters')}
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {filtered.length} {t('productsFound')}
              </span>
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length > 0 ? (
            <ProductGrid products={filtered} />
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-500 dark:text-gray-400 text-lg">{t('noProductsFound')}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => { setSearch(''); handleCategoryChange('') }}
              >
                {t('clearFilters')}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      {showFilters && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setShowFilters(false)} />
          <div className="fixed top-0 right-0 h-full w-72 bg-white dark:bg-gray-900 z-50 p-6 overflow-y-auto lg:hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg">{t('filters')}</h3>
              <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <Sidebar />
          </div>
        </>
      )}
    </div>
  )
}
