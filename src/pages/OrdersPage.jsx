import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ArrowRight, ShoppingBag, X } from 'lucide-react'
import Button from '../components/ui/Button'
import { useLang } from '../context/LanguageContext'
import { orderService } from '../services/orderService'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'

const CANCELLABLE_STATUSES = ['PENDING', 'CONFIRMED']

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
  const [orderToCancel, setOrderToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)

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

  const openCancelConfirm = (e, order) => {
    e.preventDefault()
    e.stopPropagation()
    setCancelError(null)
    setOrderToCancel(order)
  }

  const closeCancelConfirm = () => {
    if (cancelling) return
    setOrderToCancel(null)
    setCancelError(null)
  }

  const confirmCancel = async () => {
    if (!orderToCancel) return
    setCancelling(true)
    setCancelError(null)
    try {
      const updated = await orderService.cancel(orderToCancel.id)
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderToCancel.id
            ? { ...o, ...(updated || {}), status: updated?.status || 'CANCELLED' }
            : o,
        ),
      )
      setOrderToCancel(null)
    } catch (err) {
      setCancelError(err?.message || t('cancelOrderError'))
    } finally {
      setCancelling(false)
    }
  }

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
          {orders.map((order) => {
            const canCancel = CANCELLABLE_STATUSES.includes(order.status)
            return (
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
                    {canCancel && (
                      <Button
                        variant="danger"
                        size="sm"
                        type="button"
                        onClick={(e) => openCancelConfirm(e, order)}
                      >
                        {t('cancelOrder')}
                      </Button>
                    )}
                    <ArrowRight size={16} className="text-gray-400" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {orderToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={closeCancelConfirm}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {t('cancelOrderConfirmTitle')}
              </h2>
              <button
                type="button"
                onClick={closeCancelConfirm}
                disabled={cancelling}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50"
                aria-label={t('dismiss')}
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              {t('cancelOrderConfirmMessage')}
            </p>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
              {orderToCancel.orderNumber}
            </p>
            {cancelError && (
              <p className="text-sm text-red-600 mb-4">{cancelError}</p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={closeCancelConfirm}
                disabled={cancelling}
                type="button"
              >
                {t('cancelOrderAbort')}
              </Button>
              <Button
                variant="danger"
                onClick={confirmCancel}
                disabled={cancelling}
                type="button"
              >
                {cancelling ? t('cancellingOrder') : t('cancelOrderConfirm')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
