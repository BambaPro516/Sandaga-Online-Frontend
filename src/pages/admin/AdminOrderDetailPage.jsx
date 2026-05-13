import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Package,
  MapPin,
  Truck,
  Store,
  Calendar,
  CreditCard,
  StickyNote,
  User as UserIcon,
  CheckCircle2,
  Box,
  Send,
  PackageCheck,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminOrderService } from '../../services/admin/adminOrderService'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'

const NEXT_ACTION = {
  PENDING: { key: 'confirm', label: 'adminActionConfirm', icon: CheckCircle2 },
  CONFIRMED: { key: 'process', label: 'adminActionProcess', icon: Box },
  PROCESSING: { key: 'ship', label: 'adminActionShip', icon: Send },
  SHIPPED: { key: 'deliver', label: 'adminActionDeliver', icon: PackageCheck },
}

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const { t, lang } = useLang()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    adminOrderService
      .getOne(id)
      .then((data) => {
        if (cancelled) return
        setOrder(data)
        setLoading(false)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e.message || t('orderNotFound'))
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, t])

  const runAction = async (actionKey) => {
    if (!actionKey || !adminOrderService[actionKey]) return
    setActionLoading(true)
    setActionError(null)
    try {
      const updated = await adminOrderService[actionKey](id)
      if (updated) {
        setOrder((prev) => ({ ...(prev || {}), ...updated }))
      } else {
        const fresh = await adminOrderService.getOne(id)
        setOrder(fresh)
      }
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return <p className="text-gray-500">{t('loading')}…</p>
  }

  if (error || !order) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('orderNotFound')}</p>
        <Link to="/admin/orders">
          <Button variant="outline">{t('adminNavOrders')}</Button>
        </Link>
      </div>
    )
  }

  const next = NEXT_ACTION[order.status]

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {t('adminNavOrders')}
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Package size={20} className="text-primary" />
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-sm text-gray-500 mt-1">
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

        {next ? (
          <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {t('adminNextActionHint')}
            </div>
            <Button onClick={() => runAction(next.key)} disabled={actionLoading}>
              <next.icon size={16} />
              {actionLoading ? t('adminActionRunning') : t(next.label)}
            </Button>
          </div>
        ) : (
          <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-500">
            {t('adminNoFurtherAction')}
          </div>
        )}

        {actionError && (
          <div className="mt-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
            {actionError}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Section title={t('items')}>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {order.items?.map((it) => {
                const img = it.product?.images?.[0]?.url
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
                      <div className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                        {it.productName}
                      </div>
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

          <Section title={t('paymentMethod')} icon={<CreditCard size={18} />}>
            <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
              <Row label={t('paymentMethod')} value={t(`payment_${order.paymentMethod}`)} />
              <Row label={t('paymentTiming')} value={t(`timing_${order.paymentTiming}`)} />
              <Row label={t('paymentStatus')} value={t(`payStatus_${order.paymentStatus}`)} />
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

        <aside className="lg:col-span-1 space-y-6">
          <Section title={t('adminCustomerInfo')} icon={<UserIcon size={18} />}>
            {order.user ? (
              <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                <div className="font-medium text-gray-900 dark:text-white">
                  {order.user.firstName} {order.user.lastName}
                </div>
                <div>{order.user.email}</div>
                {order.user.phone && <div className="text-gray-500">{order.user.phone}</div>}
              </div>
            ) : (
              <p className="text-sm text-gray-500">—</p>
            )}
          </Section>

          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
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
          </div>
        </aside>
      </div>
    </div>
  )
}

function Section({ title, icon, children }) {
  return (
    <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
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
