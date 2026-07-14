import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Package,
  ArrowRight,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Star,
  X,
  AlertTriangle,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminProductService } from '../../services/admin/adminProductService'
import { adminSupplierService } from '../../services/admin/adminSupplierService'
import { categoryService } from '../../services/categoryService'
import { brandService } from '../../services/brandService'

const PAGE_SIZE = 20

const SORT_OPTIONS = [
  { value: 'createdAt-desc', sortBy: 'createdAt', sortOrder: 'desc' },
  { value: 'createdAt-asc', sortBy: 'createdAt', sortOrder: 'asc' },
  { value: 'name-asc', sortBy: 'name', sortOrder: 'asc' },
  { value: 'name-desc', sortBy: 'name', sortOrder: 'desc' },
  { value: 'price-asc', sortBy: 'price', sortOrder: 'asc' },
  { value: 'price-desc', sortBy: 'price', sortOrder: 'desc' },
  { value: 'stock-asc', sortBy: 'stock', sortOrder: 'asc' },
  { value: 'stock-desc', sortBy: 'stock', sortOrder: 'desc' },
]

export default function AdminProductsPage() {
  const { t } = useLang()
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [brandId, setBrandId] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [isActive, setIsActive] = useState('')
  const [inStock, setInStock] = useState('')
  const [sort, setSort] = useState('createdAt-desc')
  const [page, setPage] = useState(1)

  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      categoryService.getAll(),
      brandService.getAll(),
      adminSupplierService.list({ limit: 100, sortBy: 'name', sortOrder: 'asc' }),
    ])
      .then(([cats, brs, sups]) => {
        if (cancelled) return
        setCategories(cats)
        setBrands(brs)
        setSuppliers(sups.suppliers || [])
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const load = () => {
    setLoading(true)
    setError(null)
    const sortOpt = SORT_OPTIONS.find((s) => s.value === sort) || SORT_OPTIONS[0]
    adminProductService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        categoryId,
        brandId,
        supplierId,
        isActive,
        inStock,
        sortBy: sortOpt.sortBy,
        sortOrder: sortOpt.sortOrder,
      })
      .then(({ products: items, pagination: pg }) => {
        setProducts(items)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, categoryId, brandId, supplierId, isActive, inStock, sort])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setBrandId('')
    setSupplierId('')
    setIsActive('')
    setInStock('')
    setSort('createdAt-desc')
    setPage(1)
  }

  const askDelete = (product) => {
    setDeleteError(null)
    setConfirmDelete(product)
  }

  const closeDelete = () => {
    if (deleting) return
    setConfirmDelete(null)
    setDeleteError(null)
  }

  const doDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await adminProductService.remove(confirmDelete.id)
      setProducts((prev) =>
        prev.map((p) =>
          p.id === confirmDelete.id ? { ...p, isActive: false } : p,
        ),
      )
      setConfirmDelete(null)
    } catch (e) {
      setDeleteError(e.message || t('genericError'))
    } finally {
      setDeleting(false)
    }
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminProductsTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminProductsSubtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            {t('refresh')}
          </button>
          <Link to="/admin/products/new">
            <Button>
              <Plus size={16} />
              {t('adminProductCreate')}
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('adminProductSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <Select
            label={t('adminFilterCategory')}
            value={categoryId}
            onChange={(v) => {
              setCategoryId(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('allCategories') },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
          <Select
            label={t('adminFilterBrand')}
            value={brandId}
            onChange={(v) => {
              setBrandId(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('adminFilterAllBrands') },
              ...brands.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
          <Select
            label={t('adminNavSuppliers')}
            value={supplierId}
            onChange={(v) => {
              setSupplierId(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              ...suppliers.map((s) => ({ value: s.id, label: s.name })),
            ]}
          />
          <Select
            label={t('adminFilterActive')}
            value={isActive}
            onChange={(v) => {
              setIsActive(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              { value: 'true', label: t('adminFilterOnlyActive') },
              { value: 'false', label: t('adminFilterOnlyInactive') },
            ]}
          />
          <Select
            label={t('adminFilterStock')}
            value={inStock}
            onChange={(v) => {
              setInStock(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              { value: 'true', label: t('inStock') },
              { value: 'false', label: t('outOfStock') },
            ]}
          />
          <Select
            label={t('adminFilterSort')}
            value={sort}
            onChange={(v) => {
              setSort(v)
              setPage(1)
            }}
            options={SORT_OPTIONS.map((s) => ({
              value: s.value,
              label: t(`adminSort_${s.value}`),
            }))}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-primary hover:text-primary-dark"
          >
            {t('clearFilters')}
          </button>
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
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <Package size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminProductsEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminColProduct')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColCategory')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColBrand')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminColPrice')}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminColStock')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {products.map((p) => {
                    const img = primaryImage(p)
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Link
                            to={`/admin/products/${p.id}`}
                            className="flex items-center gap-3 group"
                          >
                            <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden shrink-0">
                              {img ? (
                                <img
                                  src={img}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                  <Package size={18} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary line-clamp-1">
                                {p.name}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center gap-2">
                                {p.sku && <span>SKU: {p.sku}</span>}
                                {p.isFeatured && (
                                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                                    <Star size={12} /> {t('featured')}
                                  </span>
                                )}
                                {p.badge && (
                                  <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">
                                    {p.badge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {p.category?.name || '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {p.brand?.name || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-semibold text-primary">
                            {Number(p.price).toLocaleString()} FCFA
                          </div>
                          {p.originalPrice && Number(p.originalPrice) > Number(p.price) && (
                            <div className="text-xs text-gray-400 line-through">
                              {Number(p.originalPrice).toLocaleString()}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`text-sm font-medium ${
                              p.stock === 0
                                ? 'text-red-600'
                                : p.stock < 5
                                  ? 'text-amber-600'
                                  : 'text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <ActiveBadge active={p.isActive} t={t} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/admin/products/${p.id}`}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('adminViewDetails')}
                            >
                              <ArrowRight size={16} />
                            </Link>
                            <Link
                              to={`/admin/products/${p.id}/edit`}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('edit')}
                            >
                              <Pencil size={16} />
                            </Link>
                            {p.isActive && (
                              <button
                                type="button"
                                onClick={() => askDelete(p)}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                                title={t('adminProductDeactivate')}
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {products.map((p) => {
                const img = primaryImage(p)
                return (
                  <li key={p.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden shrink-0">
                        {img ? (
                          <img
                            src={img}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Package size={20} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/admin/products/${p.id}`}
                          className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1"
                        >
                          {p.name}
                        </Link>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {p.category?.name} {p.brand?.name ? `• ${p.brand.name}` : ''}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-semibold text-primary text-sm">
                            {Number(p.price).toLocaleString()} FCFA
                          </span>
                          <ActiveBadge active={p.isActive} t={t} />
                          <span
                            className={`text-xs ${
                              p.stock === 0 ? 'text-red-600' : 'text-gray-500'
                            }`}
                          >
                            {t('adminStockShort')}: {p.stock}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                        >
                          <Pencil size={16} />
                        </Link>
                        {p.isActive && (
                          <button
                            type="button"
                            onClick={() => askDelete(p)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-sm">
                <span className="text-gray-500">
                  {t('adminPageOf')
                    .replace('{page}', pagination.page)
                    .replace('{totalPages}', pagination.totalPages)}{' '}
                  · {pagination.total} {t('adminColProduct').toLowerCase()}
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

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={closeDelete}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-500" />
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {t('adminProductDeactivateConfirmTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDelete}
                disabled={deleting}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              {t('adminProductDeactivateConfirmMessage')}
            </p>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
              {confirmDelete.name}
            </p>
            {deleteError && (
              <p className="text-sm text-red-600 mb-4">{deleteError}</p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={closeDelete} disabled={deleting} type="button">
                {t('cancel')}
              </Button>
              <Button variant="danger" onClick={doDelete} disabled={deleting} type="button">
                {deleting ? t('saving') : t('adminProductDeactivate')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function ActiveBadge({ active, t }) {
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
        active
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
          : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
      }`}
    >
      {active ? t('adminStateActive') : t('adminStateInactive')}
    </span>
  )
}

function primaryImage(p) {
  if (!Array.isArray(p.images) || p.images.length === 0) return ''
  const primary = p.images.find((img) => img.isPrimary) || p.images[0]
  return primary?.url || ''
}
