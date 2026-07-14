import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  Package,
  Users,
  Tag,
  FolderTree,
  Store,
  Image as ImageIcon,
  BadgePercent,
  Clock,
  CheckCircle2,
  Truck,
  ArrowRight,
} from 'lucide-react'
import { useLang } from '../../context/LanguageContext'
import { adminOrderService } from '../../services/admin/adminOrderService'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'

export default function DashboardPage() {
  const { t, lang } = useLang()
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    shipped: 0,
    delivered: 0,
  })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      adminOrderService.list({ page: 1, limit: 5 }),
      adminOrderService.list({ status: 'PENDING', page: 1, limit: 1 }),
      adminOrderService.list({ status: 'SHIPPED', page: 1, limit: 1 }),
      adminOrderService.list({ status: 'DELIVERED', page: 1, limit: 1 }),
    ])
      .then(([recentRes, pendingRes, shippedRes, deliveredRes]) => {
        if (cancelled) return
        setRecent(recentRes.orders)
        setStats({
          total: recentRes.pagination?.total ?? recentRes.orders.length,
          pending: pendingRes.pagination?.total ?? 0,
          shipped: shippedRes.pagination?.total ?? 0,
          delivered: deliveredRes.pagination?.total ?? 0,
        })
        setLoading(false)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e.message || t('genericError'))
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [t])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {t('adminDashboardTitle')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {t('adminDashboardSubtitle')}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={ShoppingBag}
          label={t('adminStatTotalOrders')}
          value={loading ? '…' : stats.total}
          tone="primary"
        />
        <StatCard
          icon={Clock}
          label={t('adminStatPending')}
          value={loading ? '…' : stats.pending}
          tone="amber"
        />
        <StatCard
          icon={Truck}
          label={t('adminStatShipped')}
          value={loading ? '…' : stats.shipped}
          tone="purple"
        />
        <StatCard
          icon={CheckCircle2}
          label={t('adminStatDelivered')}
          value={loading ? '…' : stats.delivered}
          tone="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {t('adminRecentOrders')}
            </h2>
            <Link
              to="/admin/orders"
              className="text-sm font-medium text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              {t('viewAll')} <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <p className="text-sm text-gray-500">{t('loading')}…</p>
          ) : recent.length === 0 ? (
            <p className="text-sm text-gray-500">{t('noOrdersYet')}</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/admin/orders/${o.id}`}
                    className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 -mx-2 px-2 rounded-lg"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <ShoppingBag size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-gray-900 dark:text-white">
                          {o.orderNumber}
                        </span>
                        <OrderStatusBadge status={o.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {formatDate(o.createdAt, lang)} •{' '}
                        {o.user?.firstName
                          ? `${o.user.firstName} ${o.user.lastName || ''}`.trim()
                          : o.user?.email || '—'}
                      </div>
                    </div>
                    <span className="font-semibold text-primary text-sm">
                      {Number(o.totalAmount).toLocaleString()} FCFA
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            {t('adminQuickLinks')}
          </h2>
          <ul className="space-y-2">
            <ModuleLink to="/admin/orders" icon={ShoppingBag} label={t('adminNavOrders')} />
            <ModuleLink to="/admin/products" icon={Package} label={t('adminNavProducts')} />
            <ModuleLink to="/admin/suppliers" icon={Truck} label={t('adminNavSuppliers')} />
            <ModuleLink to="/admin/users" icon={Users} label={t('adminNavUsers')} />
            <ModuleLink to="/admin/brands" icon={Tag} label={t('adminNavBrands')} />
            <ModuleLink to="/admin/categories" icon={FolderTree} label={t('adminNavCategories')} />
            <ModuleLink to="/admin/pickup-points" icon={Store} label={t('adminNavPickupPoints')} />
            <ModuleLink to="/admin/deals" icon={BadgePercent} label={t('adminNavDeals')} />
            <ModuleLink to="/admin/banners" icon={ImageIcon} label={t('adminNavBanners')} />
          </ul> 
        </div>
      </div>
    </div>
  )
}

const toneStyles = {
  primary: 'bg-primary/10 text-primary',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
}

function StatCard({ icon, label, value, tone = 'primary' }) {
  const IconCmp = icon
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${toneStyles[tone]}`}>
        <IconCmp size={18} />
      </div>
      <div className="mt-3 text-xs uppercase tracking-wide text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</div>
    </div>
  )
}

function ModuleLink({ to, icon, label }) {
  const IconCmp = icon
  return (
    <li>
      <Link
        to={to}
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200"
      >
        <IconCmp size={16} className="text-primary" />
        <span className="flex-1">{label}</span>
        <ArrowRight size={14} className="text-gray-400" />
      </Link>
    </li>
  )
}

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
