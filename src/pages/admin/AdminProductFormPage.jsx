import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, AlertCircle } from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminProductService } from '../../services/admin/adminProductService'
import { adminSupplierService } from '../../services/admin/adminSupplierService'
import { categoryService } from '../../services/categoryService'
import { brandService } from '../../services/brandService'

const BADGES = ['', 'NEW', 'SALE', 'HOT']

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  price: '',
  originalPrice: '',
  buyPrice: '',
  sku: '',
  stock: 0,
  badge: '',
  isActive: true,
  isFeatured: false,
  categoryId: '',
  brandId: '',
  supplierId: '',
}

function slugify(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function AdminProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { t } = useLang()

  const [form, setForm] = useState(EMPTY_FORM)
  const [slugTouched, setSlugTouched] = useState(isEdit)
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const lookups = Promise.all([
      categoryService.getAll(),
      brandService.getAll(),
      adminSupplierService.list({ limit: 100, isActive: 'true', sortBy: 'name', sortOrder: 'asc' }),
    ])
    const detail = isEdit ? adminProductService.getOne(id) : Promise.resolve(null)

    Promise.all([lookups, detail])
      .then(([[cats, brs, sups], product]) => {
        if (cancelled) return
        setCategories(cats)
        setBrands(brs)
        setSuppliers(sups.suppliers || [])
        if (product) {
          setForm({
            name: product.name || '',
            slug: product.slug || '',
            description: product.description || '',
            price: product.price ?? '',
            originalPrice: product.originalPrice ?? '',
            buyPrice: product.buyPrice ?? '',
            sku: product.sku || '',
            stock: product.stock ?? 0,
            badge: product.badge || '',
            isActive: product.isActive ?? true,
            isFeatured: product.isFeatured ?? false,
            categoryId: product.categoryId || '',
            brandId: product.brandId || '',
            supplierId: product.supplierId || '',
          })
        }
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
  }, [id, isEdit, t])

  const handleChange = (key, value) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'name' && !slugTouched) next.slug = slugify(value)
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError(t('adminProductErrName'))
      return
    }
    if (!form.slug.trim()) {
      setError(t('adminProductErrSlug'))
      return
    }
    if (!form.categoryId) {
      setError(t('adminProductErrCategory'))
      return
    }
    const priceNum = Number(form.price)
    if (!form.price || Number.isNaN(priceNum) || priceNum <= 0) {
      setError(t('adminProductErrPrice'))
      return
    }

    const buyPriceNum =
      form.buyPrice === '' || form.buyPrice == null ? 0 : Number(form.buyPrice)
    if (!Number.isFinite(buyPriceNum) || buyPriceNum < 0) {
      setError(t('adminProductErrBuyPrice'))
      return
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      price: priceNum,
      originalPrice:
        form.originalPrice === '' || form.originalPrice == null
          ? null
          : Number(form.originalPrice),
      buyPrice: buyPriceNum,
      sku: form.sku.trim() || null,
      stock: Number(form.stock) || 0,
      badge: form.badge || null,
      isActive: !!form.isActive,
      isFeatured: !!form.isFeatured,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      supplierId: form.supplierId || null,
    }

    setSaving(true)
    try {
      const result = isEdit
        ? await adminProductService.update(id, payload)
        : await adminProductService.create(payload)
      const targetId = result?.id || id
      navigate(`/admin/products/${targetId}`)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-gray-500">{t('loading')}…</p>
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <Link
        to={isEdit ? `/admin/products/${id}` : '/admin/products'}
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {isEdit ? t('adminProductBackToDetail') : t('adminNavProducts')}
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {isEdit ? t('adminProductEditTitle') : t('adminProductCreateTitle')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {isEdit ? t('adminProductEditSubtitle') : t('adminProductCreateSubtitle')}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title={t('adminProductSectionGeneral')}>
          <Field label={t('adminProductFieldName')} required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={inputCls}
              required
              minLength={2}
            />
          </Field>
          <Field label={t('adminProductFieldSlug')} required hint={t('adminProductFieldSlugHint')}>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true)
                handleChange('slug', e.target.value)
              }}
              className={inputCls}
              required
            />
          </Field>
          <Field label={t('adminProductFieldDescription')}>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className={`${inputCls} resize-y`}
            />
          </Field>
        </Card>

        <Card title={t('adminProductSectionPricing')}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label={t('adminProductFieldPrice')} required>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => handleChange('price', e.target.value)}
                className={inputCls}
                required
              />
            </Field>
            <Field
              label={t('adminProductFieldOriginalPrice')}
              hint={t('adminProductFieldOriginalPriceHint')}
            >
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.originalPrice}
                onChange={(e) => handleChange('originalPrice', e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field
              label={t('adminProductFieldBuyPrice')}
              hint={t('adminProductFieldBuyPriceHint')}
            >
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.buyPrice}
                onChange={(e) => handleChange('buyPrice', e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>
          <MarginPreview price={form.price} buyPrice={form.buyPrice} t={t} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminProductFieldStock')}>
              <input
                type="number"
                step="1"
                min="0"
                value={form.stock}
                onChange={(e) => handleChange('stock', e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label={t('adminProductFieldSku')}>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => handleChange('sku', e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>
        </Card>

        <Card title={t('adminProductSectionClassification')}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminFilterCategory')} required>
              <select
                value={form.categoryId}
                onChange={(e) => handleChange('categoryId', e.target.value)}
                className={inputCls}
                required
              >
                <option value="">{t('adminProductPickCategory')}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t('adminFilterBrand')}>
              <select
                value={form.brandId}
                onChange={(e) => handleChange('brandId', e.target.value)}
                className={inputCls}
              >
                <option value="">{t('adminProductNoBrand')}</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={t('adminNavSuppliers')} hint={t('adminProductSupplierHint')}>
            <select
              value={form.supplierId}
              onChange={(e) => handleChange('supplierId', e.target.value)}
              className={inputCls}
            >
              <option value="">{t('adminProductSupplierDefault')}</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('adminProductFieldBadge')}>
            <div className="flex flex-wrap gap-2">
              {BADGES.map((b) => {
                const active = form.badge === b
                return (
                  <button
                    key={b || 'NONE'}
                    type="button"
                    onClick={() => handleChange('badge', b)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {b || t('adminProductBadgeNone')}
                  </button>
                )
              })}
            </div>
          </Field>
        </Card>

        <Card title={t('adminProductSectionVisibility')}>
          <div className="space-y-3">
            <Toggle
              checked={form.isActive}
              onChange={(v) => handleChange('isActive', v)}
              label={t('adminProductFieldIsActive')}
              hint={t('adminProductFieldIsActiveHint')}
            />
            <Toggle
              checked={form.isFeatured}
              onChange={(v) => handleChange('isFeatured', v)}
              label={t('adminProductFieldIsFeatured')}
              hint={t('adminProductFieldIsFeaturedHint')}
            />
          </div>
        </Card>

        <div className="flex justify-end gap-2 sticky bottom-0 bg-gray-50 dark:bg-gray-950 py-3 -mx-4 sm:-mx-6 px-4 sm:px-6 border-t border-gray-200 dark:border-gray-800">
          <Link to={isEdit ? `/admin/products/${id}` : '/admin/products'}>
            <Button type="button" variant="ghost">
              {t('cancel')}
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            {saving ? t('saving') : isEdit ? t('adminProductSave') : t('adminProductCreate')}
          </Button>
        </div>
      </form>
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'

function Card({ title, children }) {
  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, hint, required, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
    </label>
  )
}

function MarginPreview({ price, buyPrice, t }) {
  const sell = Number(price)
  const buy = Number(buyPrice)
  if (!Number.isFinite(sell) || sell <= 0 || !Number.isFinite(buy) || buy <= 0) return null
  const profit = sell - buy
  const marginPct = (profit / sell) * 100
  const positive = profit >= 0
  return (
    <div
      className={`rounded-lg px-3 py-2 text-xs flex items-center gap-3 ${
        positive
          ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
          : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
      }`}
    >
      <span className="font-semibold">{t('adminProductMargin')}</span>
      <span>
        {profit.toLocaleString()} FCFA ({marginPct.toFixed(1)}%)
      </span>
    </div>
  )
}

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex w-11 h-6 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </button>
      <span className="text-sm">
        <span className="block font-medium text-gray-900 dark:text-white">{label}</span>
        {hint && <span className="block text-xs text-gray-500 mt-0.5">{hint}</span>}
      </span>
    </label>
  )
}
