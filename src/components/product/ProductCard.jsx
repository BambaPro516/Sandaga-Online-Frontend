import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Heart, Eye } from 'lucide-react'
import Badge from '../ui/Badge'
import Rating from '../ui/Rating'
import { useCart } from '../../context/CartContext'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../context/ToastContext'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { t } = useLang()
  const { isAuthenticated } = useAuth()
  const { isInWishlist, toggle } = useWishlist()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product)
    showToast(t('addedToCart'), 'cart')
  }

  const handleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/account')
      return
    }
    const wasInWishlist = inWishlist
    try {
      await toggle(product)
      showToast(
        wasInWishlist ? t('removedFromWishlist') : t('addedToWishlist'),
        wasInWishlist ? 'info' : 'wishlist',
      )
    } catch {
      // Silently ignore — optimistic state already reverted by WishlistContext.
    }
  }

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700">
      {/* Image */}
      <div className="relative overflow-hidden aspect-square bg-gray-100 dark:bg-gray-700">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>
        <Badge text={product.badge} />

        {/* Hover actions */}
        <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
          <button
            onClick={handleAddToCart}
            className="w-9 h-9 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-md hover:bg-primary hover:text-white transition-colors"
            title={t('addToCart')}
          >
            <ShoppingCart size={16} />
          </button>
          <button
            onClick={handleWishlist}
            className={`w-9 h-9 flex items-center justify-center rounded-full shadow-md transition-colors ${
              inWishlist
                ? 'bg-accent text-white'
                : 'bg-white dark:bg-gray-800 hover:bg-accent hover:text-white'
            }`}
            title={inWishlist ? t('removeFromWishlist') : t('addToWishlist')}
            aria-pressed={inWishlist}
          >
            <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="w-9 h-9 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-md hover:bg-navy hover:text-white transition-colors"
            title={t('quickView')}
          >
            <Eye size={16} />
          </Link>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <Link
          to={`/product/${product.slug}`}
          className="text-sm font-medium text-gray-800 dark:text-gray-100 hover:text-primary dark:hover:text-primary transition-colors line-clamp-2"
        >
          {product.name}
        </Link>
        <div className="mt-2">
          <Rating rating={product.rating} reviews={product.reviews} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-primary">{product.price} FCFA</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">{product.originalPrice} FCFA</span>
          )}
          {discount && (
            <span className="text-xs font-semibold text-accent">-{discount}%</span>
          )}
        </div>
      </div>
    </div>
  )
}
