import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { productService } from '../../services/productService'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../context/LanguageContext'
import ProductCard from '../product/ProductCard'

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

export default function CategorySection() {
  const { t } = useLang()
  const { data: categories, loading: categoriesLoading } = useApi(() => productService.getCategories(), [])
  const { data: products, loading: productsLoading } = useApi(() => productService.getProducts(), [])

  const isLoading = categoriesLoading || productsLoading

  const [activeSlug, setActiveSlug] = useState(null)
  const trackRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Set the first category as active once loaded
  useEffect(() => {
    if (categories?.length && !activeSlug) {
      setActiveSlug(categories[0].slug)
    }
  }, [categories, activeSlug])

  const filtered = (products || []).filter(p => p.category === activeSlug)

  // Check scroll ability
  const updateScrollState = () => {
    const el = trackRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }

  useEffect(() => {
    updateScrollState()
  }, [filtered])

  const scroll = (direction) => {
    const el = trackRef.current
    if (!el) return
    const cardWidth = el.querySelector(':scope > *')?.offsetWidth || 260
    const gap = 16
    const amount = (cardWidth + gap) * 2
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('browseCategories')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{t('browseCategoriesDesc')}</p>
        </div>

        {/* Category tabs with horizontal line */}
        <div className="relative border-b border-gray-200 dark:border-gray-700">
          <div className="flex overflow-x-auto scrollbar-hide gap-0 -mb-px">
            {(categories || []).map((cat) => {
              const isActive = cat.slug === activeSlug
              const translatedName = categoryNameKeys[cat.slug] ? t(categoryNameKeys[cat.slug]) : cat.name
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveSlug(cat.slug)}
                  className={`relative whitespace-nowrap px-5 py-3 text-sm font-medium transition-colors shrink-0 ${
                    isActive
                      ? 'text-primary'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                  }`}
                >
                  {translatedName}
                  {/* Active indicator bar */}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Product slideshow */}
        <div className="relative mt-8">
          {/* Prev / Next arrows */}
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute -left-3 md:left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute -right-3 md:right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600"
            >
              <ChevronRight size={20} />
            </button>
          )}

          <div
            ref={trackRef}
            onScroll={updateScrollState}
            className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-1 py-1"
          >
            {isLoading ? (
              <div className="py-12 w-full text-center">
                <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length > 0 ? (
              filtered.map(product => (
                <div key={product.id} className="w-[220px] sm:w-[240px] md:w-[260px] shrink-0">
                  <ProductCard product={product} />
                </div>
              ))
            ) : (
              <p className="text-gray-400 dark:text-gray-500 text-sm py-8 w-full text-center">
                {t('noProductsInCategory') || 'No products in this category yet.'}
              </p>
            )}
          </div>
        </div>

        {/* View all link */}
        {filtered.length > 0 && (
          <div className="text-center mt-6">
            <Link
              to={`/shop?category=${activeSlug}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              {t('viewAll') || 'View All'} →
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
