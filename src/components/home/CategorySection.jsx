import { data, Link } from 'react-router-dom'
import { Smartphone, Laptop, Headphones, Camera, Tv, Gamepad2, Tablet, Watch } from 'lucide-react'
import { productService } from '../../services/productService'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../context/LanguageContext'

const iconMap = {
  Smartphone, Laptop, Headphones, Camera, Tv, Gamepad2, Tablet, Watch,
}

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
  const { data: categories} = useApi(() => productService.getCategories(), [])

  return (
    
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('browseCategories')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{t('browseCategoriesDesc')}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {(categories || []).map((cat) => {
            const Icon = iconMap[cat.icon]
            const translatedName = categoryNameKeys[cat.slug] ? t(categoryNameKeys[cat.slug]) : cat.name
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary dark:hover:border-primary hover:shadow-lg transition-all duration-300"
              >
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 mb-3">
                  {Icon && <Icon size={28} />}
                </div>
                <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-200 group-hover:text-primary transition-colors">
                  {translatedName}
                </h3>
                <span className="text-xs text-gray-400 mt-1">{cat.count} {t('productsCount')}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
