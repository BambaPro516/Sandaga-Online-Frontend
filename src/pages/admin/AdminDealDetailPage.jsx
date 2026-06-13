import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgePercent,
  Pencil,
  Trash2,
  Plus,
  X,
  AlertTriangle,
  AlertCircle,
  Save,
  Calendar,
  Search,
  Package,
  Check,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminDealService } from '../../services/admin/adminDealService'
import { adminProductService } from '../../services/admin/adminProductService'
import { DealFormModal } from './AdminDealsPage'

export default function AdminDealDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, lang } = useLang()
  const [deal, setDeal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [actionError, setActionError] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminDealService
      .getOne(id)
      .then((d) => {
        setDeal(d)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [id])

  const handleSaved = (saved) => {
    setDeal((prev) => ({ ...(prev || {}), ...saved }))
    setEditing(false)
  }

  const handleProductsChange = (products) => {
    setDeal((prev) =>
      prev
        ? {
            ...prev,
            products,
            _count: { ...(prev._count || {}), products: products.length },
          }
        : prev,
    )
  }

  const submitDelete = async () => {
    setActionBusy(true)
    setActionError(null)
    try {
      await adminDealService.remove(deal.id)
      navigate('/admin/deals')
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setActionBusy(false)
    }
  }

  if (loading) return <p className="text-gray-500">{t('loading')}…</p>
  if (error || !deal) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('adminDealNotFound')}</p>
        <Link to="/admin/deals">
          <Button variant="outline">{t('adminNavDeals')}</Button>
        </Link>
      </div>
    )
  }

  const live = isLive(deal)

  return (
    <div className="space-y-6">
      <Link
        to="/admin/deals"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {t('adminNavDeals')}
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex flex-wrap items-start gap-5">
          <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <BadgePercent size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {deal.title}
              </h1>
              <ActiveBadge active={deal.isActive} t={t} />
              {live && <LiveBadge t={t} />}
            </div>
            {deal.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 whitespace-pre-wrap">
                {deal.description}
              </p>
            )}
            <div className="mt-3 flex items-center flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} className="text-gray-400" />
                {formatDate(deal.startDate, lang, true)} → {formatDate(deal.endDate, lang, true)}
              </span>
              <span className="text-gray-500 text-xs">
                {deal._count?.products ?? deal.products?.length ?? 0}{' '}
                {t('adminDealColProducts').toLowerCase()}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil size={14} />
              {t('edit')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              disabled={actionBusy}
            >
              <Trash2 size={14} />
              {t('adminDealDelete')}
            </Button>
          </div>
        </div>
      </div>

      <DealProductsSection
        deal={deal}
        onChange={handleProductsChange}
      />

      {editing && (
        <DealFormModal
          deal={deal}
          onClose={() => setEditing(false)}
          onSaved={handleSaved}
        />
      )}

      {confirmDelete && (
        <Modal
          onClose={() => !actionBusy && setConfirmDelete(false)}
          title={t('adminDealDeleteConfirmTitle')}
          icon={<AlertTriangle size={20} className="text-red-500" />}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            {t('adminDealDeleteConfirmMessage')}
          </p>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
            {deal.title}
          </p>
          {actionError && <p className="text-sm text-red-600 mb-4">{actionError}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)} disabled={actionBusy}>
              {t('cancel')}
            </Button>
            <Button type="button" variant="danger" onClick={submitDelete} disabled={actionBusy}>
              {actionBusy ? t('saving') : t('adminDealDelete')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function DealProductsSection({ deal, onChange }) {
  const { t } = useLang()
  const products = Array.isArray(deal.products) ? deal.products : []
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [editingPriceId, setEditingPriceId] = useState(null)
  const [priceDraft, setPriceDraft] = useState('')

  const startEditPrice = (link) => {
    setEditingPriceId(link.productId)
    setPriceDraft(String(link.dealPrice))
    setError(null)
  }

  const cancelEditPrice = () => {
    setEditingPriceId(null)
    setPriceDraft('')
  }

  const saveEditPrice = async (link) => {
    const priceNum = Number(priceDraft)
    if (!priceDraft || Number.isNaN(priceNum) || priceNum <= 0) {
      setError(t('adminDealErrPrice'))
      return
    }
    setBusyId(link.productId)
    try {
      const updated = await adminDealService.updateProduct(deal.id, link.productId, {
        dealPrice: priceNum,
      })
      onChange(
        products.map((p) =>
          p.productId === link.productId ? { ...p, ...updated } : p,
        ),
      )
      cancelEditPrice()
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusyId(null)
    }
  }

  const removeProduct = async (link) => {
    setBusyId(link.productId)
    setError(null)
    try {
      await adminDealService.removeProduct(deal.id, link.productId)
      onChange(products.filter((p) => p.productId !== link.productId))
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusyId(null)
    }
  }

  const addedIds = new Set(products.map((p) => p.productId))

  const handleAdded = (link) => {
    onChange([...products, link])
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package size={18} className="text-primary" />
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {t('adminDealProducts')}{' '}
            <span className="text-gray-400 font-normal">({products.length})</span>
          </h2>
        </div>
      </div>

      <AddProductPicker dealId={deal.id} addedIds={addedIds} onAdded={handleAdded} />

      {error && (
        <div className="text-sm text-red-600 flex items-start gap-1">
          <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {products.length === 0 ? (
        <p className="text-sm text-gray-500 py-4">{t('adminDealProductsEmpty')}</p>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {products.map((link) => {
            const p = link.product || {}
            const img = Array.isArray(p.images) && p.images[0]?.url
            const originalPrice = Number(p.price || 0)
            const dealPrice = Number(link.dealPrice || 0)
            const discount =
              originalPrice > 0 && dealPrice < originalPrice
                ? Math.round(((originalPrice - dealPrice) / originalPrice) * 100)
                : 0
            const isEditing = editingPriceId === link.productId
            const isBusy = busyId === link.productId
            return (
              <li key={link.productId} className="flex items-center gap-3 py-3">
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
                    {p.name || '—'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {t('adminDealOriginalPrice')}:{' '}
                    {originalPrice.toLocaleString()} FCFA
                  </div>
                </div>
                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={priceDraft}
                      onChange={(e) => setPriceDraft(e.target.value)}
                      className="w-28 px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => saveEditPrice(link)}
                      disabled={isBusy}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-primary disabled:opacity-50"
                      title={t('adminProductSave')}
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditPrice}
                      disabled={isBusy}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 disabled:opacity-50"
                      title={t('cancel')}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="font-bold text-primary">
                        {dealPrice.toLocaleString()} FCFA
                      </div>
                      {discount > 0 && (
                        <div className="text-[10px] font-bold text-accent">−{discount}%</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditPrice(link)}
                      disabled={isBusy}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50"
                      title={t('adminDealEditPrice')}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProduct(link)}
                      disabled={isBusy}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 disabled:opacity-50"
                      title={t('remove')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function AddProductPicker({ dealId, addedIds, onAdded }) {
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [selected, setSelected] = useState(null)
  const [dealPrice, setDealPrice] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim() || selected) {
      setResults([])
      return
    }
    debounceRef.current = setTimeout(() => {
      setSearching(true)
      adminProductService
        .list({ search: query.trim(), limit: 8, isActive: 'true' })
        .then(({ products }) => {
          setResults(products)
          setSearching(false)
        })
        .catch(() => {
          setResults([])
          setSearching(false)
        })
    }, 300)
    return () => debounceRef.current && clearTimeout(debounceRef.current)
  }, [query, selected])

  const pick = (p) => {
    setSelected(p)
    setDealPrice(String(p.price || ''))
    setResults([])
    setError(null)
  }

  const cancel = () => {
    setSelected(null)
    setDealPrice('')
    setQuery('')
    setError(null)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!selected) return
    const priceNum = Number(dealPrice)
    if (!dealPrice || Number.isNaN(priceNum) || priceNum <= 0) {
      setError(t('adminDealErrPrice'))
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const link = await adminDealService.addProduct(dealId, {
        productId: selected.id,
        dealPrice: priceNum,
      })
      // Backend response is the DealProduct row with .product (id/name/slug/price).
      // Merge in the image we already have so the row renders nicely without a refetch.
      const enriched = {
        ...link,
        product: {
          ...link.product,
          images: selected.images?.length ? [selected.images[0]] : [],
          stock: selected.stock,
        },
      }
      onAdded(enriched)
      cancel()
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 p-3">
      {selected ? (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0">
              {primaryImage(selected) ? (
                <img
                  src={primaryImage(selected)}
                  alt={selected.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <Package size={14} />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                {selected.name}
              </div>
              <div className="text-xs text-gray-500">
                {t('adminDealOriginalPrice')}: {Number(selected.price).toLocaleString()} FCFA
              </div>
            </div>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
              {t('adminDealFieldDealPrice')} *
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={dealPrice}
              onChange={(e) => setDealPrice(e.target.value)}
              className="w-32 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </label>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={cancel} disabled={submitting}>
              {t('cancel')}
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              <Save size={14} />
              {submitting ? t('saving') : t('adminDealAddProduct')}
            </Button>
          </div>
          {error && (
            <div className="w-full text-sm text-red-600 flex items-center gap-1">
              <AlertCircle size={14} /> {error}
            </div>
          )}
        </form>
      ) : (
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('adminDealAddProductPh')}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {(results.length > 0 || searching) && (
            <ul className="absolute left-0 right-0 mt-1 z-20 max-h-72 overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg">
              {searching && (
                <li className="px-3 py-2 text-xs text-gray-500">{t('loading')}…</li>
              )}
              {!searching &&
                results.map((p) => {
                  const already = addedIds.has(p.id)
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        disabled={already}
                        onClick={() => pick(p)}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-left ${
                          already
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden shrink-0">
                          {primaryImage(p) ? (
                            <img
                              src={primaryImage(p)}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Package size={14} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-900 dark:text-white line-clamp-1">
                            {p.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {Number(p.price).toLocaleString()} FCFA
                          </div>
                        </div>
                        {already && (
                          <span className="text-[10px] font-bold text-gray-400">
                            {t('adminDealAlreadyAdded')}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              {!searching && results.length === 0 && (
                <li className="px-3 py-2 text-xs text-gray-500">
                  {t('adminProductsEmpty')}
                </li>
              )}
            </ul>
          )}
        </div>
      )}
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
            <X size={20} />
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

function LiveBadge({ t }) {
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
      {t('adminBannerLive')}
    </span>
  )
}

function isLive(d) {
  if (!d.isActive) return false
  const now = Date.now()
  if (!d.startDate || !d.endDate) return false
  return new Date(d.startDate).getTime() <= now && new Date(d.endDate).getTime() >= now
}

function primaryImage(p) {
  if (!Array.isArray(p?.images) || p.images.length === 0) return ''
  const primary = p.images.find((img) => img.isPrimary) || p.images[0]
  return primary?.url || ''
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
