import { productService } from '../../services/productService'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../context/LanguageContext'

export default function BrandsSection() {
  const { t } = useLang()
  const { data: brands } = useApi(() => productService.getBrands(), [])

  return (
    <section className="py-10 md:py-16 border-t border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4">
        <h2 className="text-center text-lg font-semibold text-gray-400 dark:text-gray-500 mb-8">
          {t('trustedByBrands')}
        </h2>
        <div className="flex items-center justify-center flex-wrap gap-8 md:gap-12">
          {(brands || []).map((brand) => {
            const isObj = brand && typeof brand === 'object'
            const key = isObj ? (brand.id ?? brand.slug ?? brand.name) : brand
            const label = isObj ? brand.name : brand
            return (
              <div
                key={key}
                className="text-2xl font-bold text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 transition-colors cursor-pointer select-none"
              >
                {label}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
