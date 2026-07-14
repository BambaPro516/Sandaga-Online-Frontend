import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Truck,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  FileText,
  Package,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import {
  adminSupplierService,
  CASUAL_SUPPLIER_NAME,
} from '../../services/admin/adminSupplierService'
import { adminProductService } from '../../services/admin/adminProductService'
import { SupplierFormModal } from './AdminSuppliersPage'

const PRODUCT_PAGE_SIZE = 20

export default function AdminSupplierDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useLang()

  const [supplier, setSupplier] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [products, setProducts] = useState([])
  const [productsPagination, setProductsPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsPage, setProductsPage] = useState(1)

  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminSupplierService
      .getOne(id)
      .then((data) => {
        setSupplier(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  const loadProducts = () => {
    setProductsLoading(true)
    adminProductService
      .list({
        supplierId: id,
        page: productsPage,
        limit: PRODUCT_PAGE_SIZE,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      })
      .then(({ products: items, pagination: pg }) => {
        setProducts(items)
        setProductsPagination(pg)
        setProductsLoading(false)
      })
      .catch(() => {
        setProducts([])
        setProductsLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [id])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadProducts() }, [id, productsPage])

  const handleSaved = (saved) => {
    setSupplier((prev) => ({ ...(prev || {}), ...saved }))
    setEditing(false)
  }

  const submitDelete = async () => {
    setBusy(true)
    setActionError(null)
    try {
      await adminSupplierService.remove(supplier.id)
      navigate('/admin/suppliers')
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="text-gray-500">{t('loading')}…</p>
  if (error || !supplier) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('adminSupplierNotFound')}</p>
        <Link to="/admin/suppliers">
          <Button variant="outline">{t('adminNavSuppliers')}</Button>
        </Link>
      </div>
    )
  }

  const isCasual = supplier.name === CASUAL_SUPPLIER_NAME
  const productCount = supplier._count?.products ?? productsPagination.total ?? 0

  return (
    <div className="space-y-6">
      <Link
        to="/admin/suppliers"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {t('adminNavSuppliers')}
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex flex-wrap items-start gap-5">
          <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Truck size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {supplier.name}
              </h1>
              <ActiveBadge active={supplier.isActive} t={t} />
              {isCasual && (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                  {t('adminSupplierDefault')}
                </span>
              )}
            </div>
            {supplier.contactPerson && (
              <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {supplier.contactPerson}
              </div>
            )}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 text-sm text-gray-600 dark:text-gray-300">
              {supplier.contactEmail && (
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-gray-400" />
                  <a href={`mailto:${supplier.contactEmail}`} className="hover:text-primary">
                    {supplier.contactEmail}
                  </a>
                </div>
              )}
              {supplier.contactPhone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" />
                  <a href={`tel:${supplier.contactPhone}`} className="hover:text-primary">
                    {supplier.contactPhone}
                  </a>
                </div>
              )}
              {(supplier.address || supplier.city || supplier.country) && (
                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin size={14} className="text-gray-400 mt-0.5" />
                  <span>
                    {[supplier.address, supplier.city, supplier.country]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>
            {supplier.notes && (
              <div className="mt-3 flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                <FileText size={14} className="text-gray-400 shrink-0 mt-0.5" />
                <p className="whitespace-pre-wrap">{supplier.notes}</p>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil size={14} />
              {t('edit')}
            </Button>
            {!isCasual && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                disabled={busy}
              >
                <Trash2 size={14} />
                {t('adminSupplierDelete')}
              </Button>
            )}
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800">
          <StatTile
            icon={Package}
            label={t('adminSupplierStatProducts')}
            value={productCount}
          />
        </div>
      </div>

      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Package size={18} className="text-primary" />
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {t('adminSupplierProducts')}{' '}
            <span className="text-gray-400 font-normal">({productsPagination.total ?? 0})</span>
          </h2>
        </div>

        {productsLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}…</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-gray-500">{t('adminSupplierNoProducts')}</p>
        ) : (
          <>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {products.map((p) => {
                const img = primaryImage(p)
                const margin = computeMargin(p)
                return (
                  <li key={p.id}>
                    <Link
                      to={`/admin/products/${p.id}`}
                      className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 -mx-2 px-2 rounded-lg"
                    >
                      <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0">
                        {img ? (
                          <img src={img} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Package size={16} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                          {p.name}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                          {p.sku && <span>SKU: {p.sku}</span>}
                          <span>
                            {t('adminColStock')}: {p.stock}
                          </span>
                          {!p.isActive && (
                            <span className="text-red-500 font-semibold">
                              {t('adminStateInactive')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs text-gray-500">
                          {t('adminDealOriginalPrice')}
                        </div>
                        <div className="font-semibold text-primary">
                          {Number(p.price).toLocaleString()} FCFA
                        </div>
                      </div>
                      <div className="text-right shrink-0 min-w-[80px]">
                        <div className="text-xs text-gray-500">
                          {t('adminProductFieldBuyPrice')}
                        </div>
                        <div className="text-sm text-gray-800 dark:text-gray-200">
                          {Number(p.buyPrice || 0).toLocaleString()} FCFA
                        </div>
                      </div>
                      {margin != null && (
                        <div className="text-right shrink-0 min-w-[60px]">
                          <div className="text-xs text-gray-500">
                            {t('adminProductMargin')}
                          </div>
                          <div
                            className={`text-sm font-semibold ${
                              margin >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {margin.toFixed(0)}%
                          </div>
                        </div>
                      )}
                      <ArrowRight size={14} className="text-gray-400 shrink-0" />
                    </Link>
                  </li>
                )
              })}
            </ul>

            {productsPagination.totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 pt-3 mt-3 border-t border-gray-100 dark:border-gray-800 text-sm">
                <span className="text-gray-500">
                  {t('adminPageOf')
                    .replace('{page}', productsPagination.page)
                    .replace('{totalPages}', productsPagination.totalPages)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setProductsPage((p) => Math.max(1, p - 1))}
                    disabled={productsPagination.page <= 1 || productsLoading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t('previous')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setProductsPage((p) => Math.min(productsPagination.totalPages || 1, p + 1))
                    }
                    disabled={
                      productsPagination.page >= productsPagination.totalPages || productsLoading
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t('next')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {editing && (
        <SupplierFormModal
          supplier={supplier}
          onClose={() => setEditing(false)}
          onSaved={handleSaved}
        />
      )}

      {confirmDelete && (
        <Modal
          onClose={() => !busy && setConfirmDelete(false)}
          title={t('adminSupplierDeleteConfirmTitle')}
          icon={<AlertTriangle size={20} className="text-red-500" />}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            {t('adminSupplierDeleteConfirmMessage').replace(
              '{casual}',
              CASUAL_SUPPLIER_NAME,
            )}
          </p>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
            {supplier.name}
          </p>
          {productCount > 0 && (
            <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
              {t('adminSupplierReassignWarning')
                .replace('{count}', productCount)
                .replace('{casual}', CASUAL_SUPPLIER_NAME)}
            </div>
          )}
          {actionError && <p className="text-sm text-red-600 mb-4">{actionError}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)} disabled={busy}>
              {t('cancel')}
            </Button>
            <Button type="button" variant="danger" onClick={submitDelete} disabled={busy}>
              {busy ? t('saving') : t('adminSupplierDelete')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function StatTile({ icon, label, value }) {
  const IconCmp = icon
  return (
    <div className="inline-flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 p-3">
      <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
        <IconCmp size={18} />
      </span>
      <div>
        <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
        <div className="text-xl font-bold text-gray-900 dark:text-white">{value}</div>
      </div>
    </div>
  )
}

function Modal({ onClose, title, icon, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            {icon}
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label="close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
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

function computeMargin(p) {
  const sell = Number(p.price)
  const buy = Number(p.buyPrice)
  if (!Number.isFinite(sell) || !Number.isFinite(buy) || sell <= 0 || buy <= 0) return null
  return ((sell - buy) / sell) * 100
}
