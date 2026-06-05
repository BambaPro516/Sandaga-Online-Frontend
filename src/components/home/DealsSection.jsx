import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import CountdownTimer from '../ui/CountdownTimer'
import Rating from '../ui/Rating'
import Button from '../ui/Button'
import { useCart } from '../../context/CartContext'
import { useLang } from '../../context/LanguageContext'
import { useToast } from '../../context/ToastContext'
import { productService } from '../../services/productService'
import { useApi } from '../../hooks/useApi'

export default function DealsSection() {
  const { addToCart } = useCart()
  const { t } = useLang()
  const { showToast } = useToast()
  const { data: deals } = useApi(() => productService.getDeals(), [])

  const handleAddToCart = (deal) => {
    addToCart(deal)
    showToast(t('addedToCart'), 'cart')
  }

  return (
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              {t('flashDeals')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{t('flashDealsDesc')}</p>
          </div>
          <Link
            to="/deals"
            className="hidden sm:flex items-center gap-1 text-primary hover:text-primary-dark font-medium text-sm transition-colors"
          >
            {t('viewAll')} <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {(deals || []).map((deal) => {
            const discount = deal.originalPrice
              ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
              : 0
            return (
              <div
                key={deal.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative aspect-square bg-gray-100 dark:bg-gray-700 p-4">
                  <Link to={`/product/${deal.slug}`}>
                    <img
                      src={deal.image}
                      alt={deal.name}
                      className="w-full h-full object-cover rounded-lg"
                      loading="lazy"
                    />
                  </Link>
                  {discount > 0 && (
                    <span className="absolute top-2 left-2 bg-accent text-white text-xs font-bold px-2 py-1 rounded">
                      -{discount}%
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <Link
                    to={`/product/${deal.slug}`}
                    className="text-sm font-medium text-gray-800 dark:text-gray-100 hover:text-primary line-clamp-1"
                  >
                    {deal.name}
                  </Link>
                  <Rating rating={deal.rating} reviews={deal.reviews} />
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-lg font-bold text-primary">{deal.price} FCFA</span>
                    {deal.originalPrice && (
                      <span className="text-sm text-gray-400 line-through">{deal.originalPrice} FCFA</span>
                    )}
                  </div>
                  <div className="mt-3">
                    <CountdownTimer endDate={deal.dealEnd} />
                  </div>
                  <Button
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => handleAddToCart(deal)}
                  >
                    {t('addToCart')}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
