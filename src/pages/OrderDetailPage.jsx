import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  MapPin,
  Truck,
  Store,
  Calendar,
  CreditCard,
  StickyNote,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { useLang } from '../context/LanguageContext'
import { orderService } from '../services/orderService'
import { useCart } from '../context/CartContext'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'


function formatDate(iso, locale, withTime = false) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return d.toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    })
  } catch {
    return iso
  }
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const [search] = useSearchParams()
  const { t, lang } = useLang()
  const { reload: reloadCart } = useCart()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const justPlaced = search.get('placed') === '1'

  useEffect(() => {
    let cancelled = false
    orderService
      .getOne(id)
      .then((data) => {
        if (!cancelled) {
          setOrder(data)
          setLoading(false)
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message || 'Failed to load order')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [id])

  // After successful checkout, backend wiped the cart — sync local state.
  useEffect(() => {
    if (justPlaced && reloadCart) reloadCart()
  }, [justPlaced, reloadCart])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center text-gray-500">
        {t('loading')}…
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-red-600 mb-4">{error || t('orderNotFound')}</p>
        <Link to="/my-orders">
          <Button variant="outline">{t('myOrders')}</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        to="/my-orders"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary mb-4"
      >
        <ArrowLeft size={16} /> {t('myOrders')}
      </Link>

      {justPlaced && (
        <div className="mb-6 rounded-2xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-5 flex items-start gap-3">
          <CheckCircle2 size={28} className="text-green-600 shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-green-800 dark:text-green-200">
              {t('orderPlacedTitle')}
            </h2>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              {t('orderPlacedMessage')}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Package size={20} className="text-primary" />
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {t('placedOn')} {formatDate(order.createdAt, lang, true)}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              {t('total')}
            </div>
            <div className="text-2xl font-bold text-primary">
              {Number(order.totalAmount).toLocaleString()} FCFA
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <Section title={t('items')}>
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {order.items?.map((it) => {
                const img = it.product?.images?.[0]?.url
                const slug = it.product?.slug
                return (
                  <li key={it.id} className="flex items-center gap-4 py-3">
                    {img && (
                      <img
                        src={img}
                        alt={it.productName}
                        className="w-16 h-16 rounded-lg object-cover bg-gray-100 dark:bg-gray-700 shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      {slug ? (
                        <Link
                          to={`/product/${slug}`}
                          className="font-medium text-sm text-gray-900 dark:text-white hover:text-primary line-clamp-1"
                        >
                          {it.productName}
                        </Link>
                      ) : (
                        <span className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                          {it.productName}
                        </span>
                      )}
                      <div className="text-xs text-gray-500 mt-0.5">
                        {it.quantity} × {Number(it.unitPrice).toLocaleString()} FCFA
                      </div>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {Number(it.totalPrice).toLocaleString()} FCFA
                    </span>
                  </li>
                )
              })}
            </ul>
          </Section>

          {/* Delivery */}
          <Section
            title={
              order.deliveryMethod === 'PICKUP_POINT'
                ? t('pickupPoint')
                : t('shippingAddress')
            }
            icon={
              order.deliveryMethod === 'PICKUP_POINT' ? (
                <Store size={18} />
              ) : (
                <Truck size={18} />
              )
            }
          >
            {order.deliveryMethod === 'PICKUP_POINT' && order.pickupPoint ? (
              <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                <div className="font-medium text-gray-900 dark:text-white">
                  {order.pickupPoint.name}
                </div>
                <div className="flex items-start gap-1.5">
                  <MapPin size={14} className="mt-0.5 text-gray-400" />
                  <span>
                    {order.pickupPoint.address}, {order.pickupPoint.city}
                  </span>
                </div>
                {order.pickupPoint.phone && (
                  <div className="text-gray-500">{order.pickupPoint.phone}</div>
                )}
              </div>
            ) : order.shippingAddress ? (
              <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                <div className="font-medium text-gray-900 dark:text-white">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </div>
                <div>{order.shippingAddress.street}</div>
                <div>
                  {order.shippingAddress.zipCode} {order.shippingAddress.city},{' '}
                  {order.shippingAddress.country}
                </div>
                {order.shippingAddress.phone && (
                  <div className="text-gray-500">{order.shippingAddress.phone}</div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">—</p>
            )}
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <Calendar size={14} />
              {t('expectedDelivery')}: {formatDate(order.deliveryDate, lang)}
            </div>
          </Section>

          {/* Payment + notes */}
          <Section title={t('paymentMethod')} icon={<CreditCard size={18} />}>
            <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
              <div>
                <span className="text-gray-500">{t('paymentMethod')}:</span>{' '}
                <span className="font-medium">{t(`payment_${order.paymentMethod}`)}</span>
              </div>
              <div>
                <span className="text-gray-500">{t('paymentTiming')}:</span>{' '}
                <span className="font-medium">{t(`timing_${order.paymentTiming}`)}</span>
              </div>
              <div>
                <span className="text-gray-500">{t('paymentStatus')}:</span>{' '}
                <span className="font-medium">{t(`payStatus_${order.paymentStatus}`)}</span>
              </div>
            </div>
          </Section>

          {order.notes && (
            <Section title={t('orderNotes')} icon={<StickyNote size={18} />}>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {order.notes}
              </p>
            </Section>
          )}
        </div>

        {/* Totals side */}
        <aside className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
              {t('orderSummary')}
            </h3>
            <div className="space-y-2 text-sm">
              <Row
                label={t('subtotal')}
                value={`${Number(order.subtotal).toLocaleString()} FCFA`}
              />
              <Row
                label={t('shipping')}
                value={
                  Number(order.shippingCost) === 0
                    ? t('free')
                    : `${Number(order.shippingCost).toLocaleString()} FCFA`
                }
              />
              {Number(order.taxAmount) > 0 && (
                <Row
                  label={t('tax')}
                  value={`${Number(order.taxAmount).toLocaleString()} FCFA`}
                />
              )}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between text-base">
                <span className="font-bold text-gray-900 dark:text-white">
                  {t('total')}
                </span>
                <span className="font-bold text-primary">
                  {Number(order.totalAmount).toLocaleString()} FCFA
                </span>
              </div>
            </div>
            <Link to="/shop" className="block mt-6">
              <Button variant="outline" className="w-full">
                {t('continueShopping')}
              </Button>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Section({ title, icon, children }) {
  return (
    <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5">
      <div className="flex items-center gap-2 mb-3">
        {icon && <span className="text-primary">{icon}</span>}
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600 dark:text-gray-400">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
