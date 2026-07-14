import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  Star,
  X,
  Image as ImageIcon,
  ListChecks,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Truck,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminProductService } from '../../services/admin/adminProductService'
import { productImageService } from '../../services/productImageService'
import { productFeatureService } from '../../services/productFeatureService'

export default function AdminProductDetailPage() {
  const { id } = useParams()
  const { t } = useLang()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [actionPending, setActionPending] = useState(false)
  const [actionError, setActionError] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminProductService
      .getOne(id)
      .then((data) => {
        setProduct(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [id])

  const onImagesChange = (images) => {
    setProduct((p) => (p ? { ...p, images } : p))
  }
  const onFeaturesChange = (features) => {
    setProduct((p) => (p ? { ...p, features } : p))
  }

  const toggleActive = async () => {
    if (!product) return
    setActionPending(true)
    setActionError(null)
    try {
      if (product.isActive) {
        await adminProductService.remove(product.id)
        setProduct((p) => ({ ...p, isActive: false }))
      } else {
        const updated = await adminProductService.update(product.id, { isActive: true })
        setProduct(updated)
      }
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setActionPending(false)
    }
  }

  const confirmDeactivate = async () => {
    if (!product) return
    setActionPending(true)
    setActionError(null)
    try {
      await adminProductService.remove(product.id)
      setProduct((p) => ({ ...p, isActive: false }))
      setConfirmDelete(false)
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setActionPending(false)
    }
  }

  if (loading) {
    return <p className="text-gray-500">{t('loading')}…</p>
  }
  if (error || !product) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('adminProductNotFound')}</p>
        <Link to="/admin/products">
          <Button variant="outline">{t('adminNavProducts')}</Button>
        </Link>
      </div>
    )
  }

  const primary = primaryImage(product)

  return (
    <div className="space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {t('adminNavProducts')}
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex flex-wrap items-start gap-5">
          <div className="w-28 h-28 rounded-xl bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0">
            {primary ? (
              <img src={primary} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ImageIcon size={28} />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {product.name}
              </h1>
              <ActiveBadge active={product.isActive} t={t} />
              {product.isFeatured && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                  <Star size={12} /> {t('featured')}
                </span>
              )}
              {product.badge && (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                  {product.badge}
                </span>
              )}
            </div>
            <div className="text-sm text-gray-500 mt-1 flex flex-wrap items-center gap-x-2">
              <span>{product.category?.name}</span>
              {product.brand?.name && (
                <>
                  <span>•</span>
                  <span>{product.brand.name}</span>
                </>
              )}
              {product.sku && (
                <>
                  <span>•</span>
                  <span>SKU: {product.sku}</span>
                </>
              )}
              {product.supplier && (
                <>
                  <span>•</span>
                  <Link
                    to={`/admin/suppliers/${product.supplier.id}`}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <Truck size={12} /> {product.supplier.name}
                  </Link>
                </>
              )}
            </div>
            <div className="mt-3 flex items-end gap-3 flex-wrap">
              <span className="text-2xl font-bold text-primary">
                {Number(product.price).toLocaleString()} FCFA
              </span>
              {product.originalPrice &&
                Number(product.originalPrice) > Number(product.price) && (
                  <span className="text-sm text-gray-400 line-through pb-1">
                    {Number(product.originalPrice).toLocaleString()} FCFA
                  </span>
                )}
              <span
                className={`pb-1 text-sm ${
                  product.stock === 0 ? 'text-red-600' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                · {t('adminColStock')}: {product.stock}
              </span>
            </div>
            <ProfitLine product={product} t={t} />
            {product.description && (
              <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {product.description}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <Link to={`/admin/products/${product.id}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil size={14} />
                {t('edit')}
              </Button>
            </Link>
            {product.isActive ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                disabled={actionPending}
              >
                <Trash2 size={14} />
                {t('adminProductDeactivate')}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={toggleActive}
                disabled={actionPending}
              >
                <RotateCcw size={14} />
                {actionPending ? t('saving') : t('adminProductReactivate')}
              </Button>
            )}
          </div>
        </div>
        {actionError && (
          <div className="mt-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-2.5 text-sm text-red-700 dark:text-red-300">
            {actionError}
          </div>
        )}
      </div>

      <ImagesSection product={product} onChange={onImagesChange} />
      <FeaturesSection product={product} onChange={onFeaturesChange} />

      {confirmDelete && (
        <Modal
          onClose={() => !actionPending && setConfirmDelete(false)}
          title={t('adminProductDeactivateConfirmTitle')}
          icon={<AlertTriangle size={20} className="text-amber-500" />}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            {t('adminProductDeactivateConfirmMessage')}
          </p>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
            {product.name}
          </p>
          {actionError && <p className="text-sm text-red-600 mb-4">{actionError}</p>}
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setConfirmDelete(false)}
              disabled={actionPending}
              type="button"
            >
              {t('cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={confirmDeactivate}
              disabled={actionPending}
              type="button"
            >
              {actionPending ? t('saving') : t('adminProductDeactivate')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function ImagesSection({ product, onChange }) {
  const { t } = useLang()
  const [adding, setAdding] = useState(false)
  const [url, setUrl] = useState('')
  const [altText, setAltText] = useState('')
  const [isPrimary, setIsPrimary] = useState(false)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const images = Array.isArray(product.images) ? product.images : []

  const resetForm = () => {
    setUrl('')
    setAltText('')
    setIsPrimary(false)
    setError(null)
  }

  const addImage = async (e) => {
    e.preventDefault()
    if (!url.trim()) {
      setError(t('adminImageErrUrl'))
      return
    }
    setAdding(true)
    setError(null)
    try {
      const created = await productImageService.create({
        productId: product.id,
        url: url.trim(),
        altText: altText.trim() || null,
        sortOrder: images.length,
        isPrimary,
      })
      let nextImages = [...images, created]
      if (isPrimary) {
        nextImages = nextImages.map((img) =>
          img.id === created.id ? img : { ...img, isPrimary: false },
        )
      }
      onChange(nextImages)
      resetForm()
    } catch (err) {
      setError(err.message || t('genericError'))
    } finally {
      setAdding(false)
    }
  }

  const setAsPrimary = async (img) => {
    setBusyId(img.id)
    try {
      await productImageService.update(img.id, { isPrimary: true })
      onChange(
        images.map((i) => ({ ...i, isPrimary: i.id === img.id })),
      )
    } catch (err) {
      setError(err.message || t('genericError'))
    } finally {
      setBusyId(null)
    }
  }

  const removeImage = async (img) => {
    setBusyId(img.id)
    try {
      await productImageService.remove(img.id)
      onChange(images.filter((i) => i.id !== img.id))
    } catch (err) {
      setError(err.message || t('genericError'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ImageIcon size={18} className="text-primary" />
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {t('adminProductImages')}{' '}
            <span className="text-gray-400 font-normal">({images.length})</span>
          </h2>
        </div>
      </div>

      {images.length === 0 ? (
        <p className="text-sm text-gray-500 mb-4">{t('adminProductImagesEmpty')}</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
          {images.map((img) => (
            <li
              key={img.id}
              className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700"
            >
              <div className="aspect-square bg-gray-100 dark:bg-gray-800">
                <img
                  src={img.url}
                  alt={img.altText || ''}
                  className="w-full h-full object-cover"
                />
              </div>
              {img.isPrimary && (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-white">
                  <CheckCircle2 size={10} /> {t('primary')}
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                {!img.isPrimary && (
                  <button
                    type="button"
                    onClick={() => setAsPrimary(img)}
                    disabled={busyId === img.id}
                    className="text-[10px] font-semibold text-white hover:underline disabled:opacity-50"
                  >
                    {t('adminImageMakePrimary')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img)}
                  disabled={busyId === img.id}
                  className="text-white p-1 rounded hover:bg-white/10 disabled:opacity-50 ml-auto"
                  title={t('remove')}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={addImage} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-semibold text-gray-500 mb-1">
              {t('adminImageFieldUrl')} *
            </span>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…"
              className={smallInputCls}
              required
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-gray-500 mb-1">
              {t('adminImageFieldAlt')}
            </span>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              className={smallInputCls}
            />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            {t('adminImageMakePrimary')}
          </label>
          <Button type="submit" size="sm" disabled={adding}>
            <Plus size={14} />
            {adding ? t('saving') : t('adminImageAdd')}
          </Button>
        </div>
        {error && (
          <div className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle size={14} /> {error}
          </div>
        )}
      </form>
    </section>
  )
}

function FeaturesSection({ product, onChange }) {
  const { t } = useLang()
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const features = Array.isArray(product.features) ? product.features : []

  const addFeature = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError(t('adminFeatureErrName'))
      return
    }
    setAdding(true)
    setError(null)
    try {
      const created = await productFeatureService.create({
        productId: product.id,
        name: name.trim(),
        sortOrder: features.length,
      })
      onChange([...features, created])
      setName('')
    } catch (err) {
      setError(err.message || t('genericError'))
    } finally {
      setAdding(false)
    }
  }

  const removeFeature = async (feat) => {
    setBusyId(feat.id)
    try {
      await productFeatureService.remove(feat.id)
      onChange(features.filter((f) => f.id !== feat.id))
    } catch (err) {
      setError(err.message || t('genericError'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-center gap-2 mb-4">
        <ListChecks size={18} className="text-primary" />
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          {t('adminProductFeatures')}{' '}
          <span className="text-gray-400 font-normal">({features.length})</span>
        </h2>
      </div>

      {features.length === 0 ? (
        <p className="text-sm text-gray-500 mb-4">{t('adminProductFeaturesEmpty')}</p>
      ) : (
        <ul className="space-y-2 mb-4">
          {features.map((f) => (
            <li
              key={f.id}
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800"
            >
              <CheckCircle2 size={16} className="text-primary shrink-0" />
              <span className="flex-1 text-sm text-gray-800 dark:text-gray-200">{f.name}</span>
              <button
                type="button"
                onClick={() => removeFeature(f)}
                disabled={busyId === f.id}
                className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 disabled:opacity-50"
                title={t('remove')}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={addFeature} className="flex items-center gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('adminFeaturePh')}
          className={`${smallInputCls} flex-1`}
        />
        <Button type="submit" size="sm" disabled={adding}>
          <Plus size={14} />
          {adding ? t('saving') : t('adminFeatureAdd')}
        </Button>
      </form>
      {error && (
        <div className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle size={14} /> {error}
        </div>
      )}
    </section>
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
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {icon}
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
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

function primaryImage(p) {
  if (!Array.isArray(p.images) || p.images.length === 0) return ''
  const primary = p.images.find((img) => img.isPrimary) || p.images[0]
  return primary?.url || ''
}

function ProfitLine({ product, t }) {
  const sell = Number(product.price)
  const buy = Number(product.buyPrice)
  if (!Number.isFinite(sell) || sell <= 0) return null
  if (!Number.isFinite(buy) || buy <= 0) {
    return (
      <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
        <span className="font-semibold">{t('adminProductFieldBuyPrice')}:</span>
        <span className="italic">{t('notDefined')}</span>
      </div>
    )
  }
  const profit = sell - buy
  const marginPct = (profit / sell) * 100
  const positive = profit >= 0
  const TrendIcon = positive ? TrendingUp : TrendingDown
  return (
    <div className="mt-2 flex items-center gap-3 text-xs flex-wrap">
      <span className="text-gray-500">
        <span className="font-semibold">{t('adminProductFieldBuyPrice')}:</span>{' '}
        {buy.toLocaleString()} FCFA
      </span>
      <span
        className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full ${
          positive
            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
        }`}
      >
        <TrendIcon size={12} />
        {t('adminProductMargin')}: {profit.toLocaleString()} FCFA ({marginPct.toFixed(1)}%)
      </span>
    </div>
  )
}

const smallInputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'
