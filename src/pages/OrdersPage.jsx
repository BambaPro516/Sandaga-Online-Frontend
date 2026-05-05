import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ArrowRight, ShoppingBag } from 'lucide-react'
import Button from '../components/ui/Button'
import { useLang } from '../context/LanguageContext'
import { orderService } from '../services/orderService'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'

function formatDate(iso, locale) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

export default function OrdersPage() {
  const { t, lang } = useLang()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    orderService
      .getMine()
      .then((data) => {
        if (cancelled) return
        setOrders(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e.message || 'Failed to load orders')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {t('myOrders')}
        </h1>
        <Link
          to="/account"
          className="text-sm font-medium text-primary hover:text-primary-dark"
        >
          ← {t('myAccount')}
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-500">{t('loading')}…</p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <ShoppingBag size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">{t('noOrdersYet')}</p>
          <Link to="/shop">
            <Button>{t('continueShopping')}</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/my-orders/${order.id}`}
              className="block bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <div className="shrink-0 w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Package size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatDate(order.createdAt, lang)} • {order.items?.length || 0}{' '}
                    {t('items')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-primary">
                    {Number(order.totalAmount).toLocaleString()} FCFA
                  </span>
                  <ArrowRight size={16} className="text-gray-400" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
