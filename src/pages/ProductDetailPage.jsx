import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Heart, ChevronRight, Minus, Plus, Truck, RotateCcw, Shield } from 'lucide-react'
import { useState } from 'react'
import { productService } from '../services/productService'
import { useApi } from '../hooks/useApi'
import { useCart } from '../context/CartContext'
import { useLang } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Rating from '../components/ui/Rating'
import ProductGrid from '../components/product/ProductGrid'
import Seo from '../components/seo/Seo'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const { addToCart } = useCart()
  const { t } = useLang()
  const { isAuthenticated } = useAuth()
  const { isInWishlist, toggle } = useWishlist()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  const { data: product, loading } = useApi(() => productService.getProductBySlug(slug), [slug])
  const { data: allProducts } = useApi(() => productService.getProducts(), [])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">{t('productNotFound')}</h2>
        <Link to="/shop" className="text-primary hover:underline">{t('backToShop')}</Link>
      </div>
    )
  }

  const related = (allProducts || [])
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = () => {
    addToCart(product, quantity)
    showToast(t('addedToCart'), 'cart')
  }

  const handleWishlist = async () => {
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

  const metaDescription = (product.description || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160)

  return (
    <div className="container mx-auto px-4 py-8">
      <Seo
        title={product.name}
        description={metaDescription || undefined}
        path={`/product/${slug}`}
        image={product.images?.[0]}
        type="product"
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-8">
        <Link to="/" className="hover:text-primary">{t('home')}</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-primary">{t('shop')}</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${product.category}`} className="hover:text-primary capitalize">{product.category}</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 dark:text-white truncate">{product.name}</span>
      </div>

      {/* Product detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden mb-4">
            <img
              src={product.images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    i === activeImage ? 'border-primary' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
            {product.name}
          </h1>
          <div className="flex items-center gap-4 mb-4">
            <Rating rating={product.rating} reviews={product.reviews} />
            <span className={`text-sm font-medium ${product.inStock ? 'text-success' : 'text-accent'}`}>
              {product.inStock ? t('inStock') : t('outOfStock')}
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            {/* <span className="text-3xl font-bold text-primary">${product.price}</span> */}
            <span className="text-3xl font-bold text-primary">{product.price} FCFA</span>
            {product.originalPrice && (
              <>
                {/* <span className="text-lg text-gray-400 line-through">${product.originalPrice}</span> */}
                <span className="text-lg text-gray-400 line-through">{product.originalPrice} FCFA</span>
                <span className="px-2 py-0.5 bg-accent/10 text-accent text-sm font-semibold rounded">-{discount}%</span>
              </>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
            {product.description}
          </p>

          {/* Features */}
          <div className="flex flex-wrap gap-2 mb-6">
            {product.features.map((feat) => (
              <span
                key={feat}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-sm rounded-full text-gray-700 dark:text-gray-300"
              >
                {feat}
              </span>
            ))}
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
            >
              <ShoppingCart size={18} /> {t('addToCart')}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleWishlist}
              title={inWishlist ? t('removeFromWishlist') : t('addToWishlist')}
              aria-pressed={inWishlist}
              className={inWishlist ? 'text-accent border-accent' : ''}
            >
              <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
            </Button>
          </div>

          {/* Perks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <Truck size={20} className="text-primary shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">{t('freeShipping')}</p>
                <p className="text-gray-500 dark:text-gray-400">{t('freeShippingDesc')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw size={20} className="text-primary shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">{t('easyReturns')}</p>
                <p className="text-gray-500 dark:text-gray-400">{t('easyReturnsDesc')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield size={20} className="text-primary shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">{t('warranty')}</p>
                <p className="text-gray-500 dark:text-gray-400">{t('warrantyDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            {t('relatedProducts')}
          </h2>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  )
}
