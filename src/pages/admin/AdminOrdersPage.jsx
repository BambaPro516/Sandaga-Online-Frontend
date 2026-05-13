import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useLang } from '../../context/LanguageContext'
import { adminOrderService } from '../../services/admin/adminOrderService'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'

const STATUS_FILTERS = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
]

const PAGE_SIZE = 20

export default function AdminOrdersPage() {
  const { t, lang } = useLang()
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')

  const load = (opts = {}) => {
    const targetPage = opts.page ?? page
    const targetStatus = opts.status ?? statusFilter
    setLoading(true)
    setError(null)

    const listParams = { page: targetPage, limit: PAGE_SIZE }
    if (targetStatus !== 'ALL') listParams.status = targetStatus

    const countRequests = STATUS_FILTERS.slice(1).map((s) =>
      adminOrderService.list({ status: s, page: 1, limit: 1 }),
    )

    Promise.all([adminOrderService.list(listParams), ...countRequests])
      .then(([listRes, ...countResults]) => {
        setOrders(listRes.orders)
        setPagination(listRes.pagination)
        const nextCounts = { ALL: 0 }
        STATUS_FILTERS.slice(1).forEach((s, i) => {
          const c = countResults[i].pagination?.total ?? 0
          nextCounts[s] = c
          nextCounts.ALL += c
        })
        setCounts(nextCounts)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load({ page, status: statusFilter }) }, [page, statusFilter])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orders
    return orders.filter((o) => {
      const haystack = [
        o.orderNumber,
        o.user?.email,
        o.user?.firstName,
        o.user?.lastName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [orders, query])

  const handleStatusChange = (s) => {
    setStatusFilter(s)
    setPage(1)
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminOrdersTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminOrdersSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => load({ page, status: statusFilter })}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {t('refresh')}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('adminOrdersSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => {
            const isActive = statusFilter === s
            const label = s === 'ALL' ? t('all') : t(`status_${s}`)
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleStatusChange(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {label}
                <span className="ml-1.5 opacity-70">({counts[s] ?? 0})</span>
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">{t('loading')}…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminOrdersEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminColOrder')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColCustomer')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColDate')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColStatus')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminColTotal')}
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map((o) => (
                    <tr
                      key={o.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="font-semibold text-gray-900 dark:text-white hover:text-primary"
                        >
                          {o.orderNumber}
                        </Link>
                        <div className="text-xs text-gray-500">
                          {o.items?.length || 0} {t('items')}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {o.user?.firstName
                            ? `${o.user.firstName} ${o.user.lastName || ''}`.trim()
                            : '—'}
                        </div>
                        <div className="text-xs text-gray-500">{o.user?.email || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        {formatDate(o.createdAt, lang)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">
                        {Number(o.totalAmount).toLocaleString()} FCFA
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark"
                        >
                          {t('adminViewDetails')} <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/admin/orders/${o.id}`}
                    className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {o.orderNumber}
                      </span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      {formatDate(o.createdAt, lang)} •{' '}
                      {o.user?.firstName
                        ? `${o.user.firstName} ${o.user.lastName || ''}`.trim()
                        : o.user?.email || '—'}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {o.items?.length || 0} {t('items')}
                      </span>
                      <span className="font-semibold text-primary">
                        {Number(o.totalAmount).toLocaleString()} FCFA
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-sm">
                <span className="text-gray-500">
                  {t('adminPageOf')
                    .replace('{page}', pagination.page)
                    .replace('{totalPages}', pagination.totalPages)}{' '}
                  · {pagination.total} {t('items')}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={pagination.page <= 1 || loading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                    {t('previous')}
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={pagination.page >= pagination.totalPages || loading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t('next')}
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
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
