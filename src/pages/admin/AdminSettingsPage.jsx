import { useEffect, useState } from 'react'
import {
  Save,
  AlertCircle,
  CheckCircle2,
  Building2,
  Mail,
  Share2,
  Truck,
  RefreshCw,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminSettingService } from '../../services/admin/adminSettingService'

const URL_FIELDS = [
  'logoUrl',
  'faviconUrl',
  'facebookUrl',
  'instagramUrl',
  'tiktokUrl',
  'twitterUrl',
  'youtubeUrl',
]

const NUMERIC_FIELDS = ['homeDeliveryCost', 'pickupDeliveryCost', 'defaultTaxRate']

const EMPTY = {
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  contactCity: '',
  contactCountry: '',
  siteName: '',
  siteTagline: '',
  logoUrl: '',
  faviconUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  whatsappNumber: '',
  tiktokUrl: '',
  twitterUrl: '',
  youtubeUrl: '',
  currency: 'XOF',
  homeDeliveryCost: 0,
  pickupDeliveryCost: 0,
  defaultTaxRate: 0,
}

function toFormShape(settings) {
  if (!settings) return EMPTY
  const out = { ...EMPTY }
  Object.keys(EMPTY).forEach((k) => {
    const v = settings[k]
    if (v === null || v === undefined) {
      out[k] = NUMERIC_FIELDS.includes(k) ? 0 : ''
    } else {
      out[k] = v
    }
  })
  return out
}

function toPayload(form) {
  const payload = {}
  Object.entries(form).forEach(([k, v]) => {
    if (NUMERIC_FIELDS.includes(k)) {
      const n = Number(v)
      payload[k] = Number.isFinite(n) ? n : 0
      return
    }
    if (typeof v === 'string') {
      const trimmed = v.trim()
      // For optional URL / contact fields, send null when empty so backend stores null.
      if (!trimmed && k !== 'siteName' && k !== 'currency') {
        payload[k] = null
        return
      }
      payload[k] = trimmed
    } else {
      payload[k] = v
    }
  })
  return payload
}

function isUrl(s) {
  if (!s) return true
  try {
    new URL(s)
    return true
  } catch {
    return false
  }
}

export default function AdminSettingsPage() {
  const { t } = useLang()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const load = () => {
    setLoading(true)
    setLoadError(null)
    adminSettingService
      .get()
      .then((data) => {
        setForm(toFormShape(data))
        setLoading(false)
      })
      .catch((e) => {
        setLoadError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!form.siteName.trim()) {
      setError(t('adminSettingsErrSiteName'))
      return
    }
    if (form.contactEmail && !/^\S+@\S+\.\S+$/.test(form.contactEmail.trim())) {
      setError(t('adminSettingsErrEmail'))
      return
    }
    const currency = form.currency.trim().toUpperCase()
    if (currency.length !== 3) {
      setError(t('adminSettingsErrCurrency'))
      return
    }
    for (const f of URL_FIELDS) {
      if (form[f] && !isUrl(form[f])) {
        setError(`${t(`adminSettingsField_${f}`)}: ${t('adminSettingsErrUrl')}`)
        return
      }
    }
    for (const f of NUMERIC_FIELDS) {
      const n = Number(form[f])
      if (!Number.isFinite(n) || n < 0) {
        setError(`${t(`adminSettingsField_${f}`)}: ${t('adminSettingsErrNumber')}`)
        return
      }
      if (f === 'defaultTaxRate' && n > 100) {
        setError(t('adminSettingsErrTaxRate'))
        return
      }
    }

    setSaving(true)
    try {
      const saved = await adminSettingService.update({
        ...toPayload(form),
        currency,
      })
      setForm(toFormShape(saved))
      setSuccess(true)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-gray-500">{t('loading')}…</p>
  }

  if (loadError) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-red-600">{loadError}</p>
        <Button variant="outline" onClick={load}>
          <RefreshCw size={14} />
          {t('refresh')}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminSettingsTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminSettingsSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={saving}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {t('refresh')}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-3 text-sm text-green-700 dark:text-green-300 flex items-start gap-2">
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{t('adminSettingsSaved')}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title={t('adminSettingsSectionBranding')} icon={<Building2 size={18} />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminSettingsField_siteName')} required>
              <input
                type="text"
                value={form.siteName}
                onChange={(e) => set('siteName', e.target.value)}
                className={inputCls}
                required
                minLength={1}
                maxLength={100}
              />
            </Field>
            <Field label={t('adminSettingsField_siteTagline')}>
              <input
                type="text"
                value={form.siteTagline}
                onChange={(e) => set('siteTagline', e.target.value)}
                className={inputCls}
                maxLength={255}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label={t('adminSettingsField_logoUrl')}
              hint={t('adminSettingsHintLogo')}
            >
              <input
                type="url"
                value={form.logoUrl}
                onChange={(e) => set('logoUrl', e.target.value)}
                placeholder="https://…"
                className={inputCls}
              />
              {form.logoUrl && (
                <div className="mt-2 inline-flex items-center justify-center w-20 h-20 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <img src={form.logoUrl} alt="logo preview" className="w-full h-full object-contain" />
                </div>
              )}
            </Field>
            <Field label={t('adminSettingsField_faviconUrl')}>
              <input
                type="url"
                value={form.faviconUrl}
                onChange={(e) => set('faviconUrl', e.target.value)}
                placeholder="https://…/favicon.ico"
                className={inputCls}
              />
              {form.faviconUrl && (
                <div className="mt-2 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <img src={form.faviconUrl} alt="favicon preview" className="w-full h-full object-contain" />
                </div>
              )}
            </Field>
          </div>
        </Card>

        <Card title={t('adminSettingsSectionContact')} icon={<Mail size={18} />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminSettingsField_contactEmail')}>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => set('contactEmail', e.target.value)}
                placeholder="contact@buurelec.com"
                className={inputCls}
              />
            </Field>
            <Field label={t('adminSettingsField_contactPhone')}>
              <input
                type="tel"
                value={form.contactPhone}
                onChange={(e) => set('contactPhone', e.target.value)}
                className={inputCls}
                maxLength={50}
              />
            </Field>
          </div>
          <Field label={t('adminSettingsField_contactAddress')}>
            <input
              type="text"
              value={form.contactAddress}
              onChange={(e) => set('contactAddress', e.target.value)}
              className={inputCls}
              maxLength={255}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminSettingsField_contactCity')}>
              <input
                type="text"
                value={form.contactCity}
                onChange={(e) => set('contactCity', e.target.value)}
                className={inputCls}
                maxLength={100}
              />
            </Field>
            <Field label={t('adminSettingsField_contactCountry')}>
              <input
                type="text"
                value={form.contactCountry}
                onChange={(e) => set('contactCountry', e.target.value)}
                className={inputCls}
                maxLength={100}
              />
            </Field>
          </div>
        </Card>

        <Card title={t('adminSettingsSectionSocial')} icon={<Share2 size={18} />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('adminSettingsField_facebookUrl')}>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => set('facebookUrl', e.target.value)}
                placeholder="https://facebook.com/…"
                className={inputCls}
              />
            </Field>
            <Field label={t('adminSettingsField_instagramUrl')}>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => set('instagramUrl', e.target.value)}
                placeholder="https://instagram.com/…"
                className={inputCls}
              />
            </Field>
            <Field label={t('adminSettingsField_whatsappNumber')} hint={t('adminSettingsHintWhatsapp')}>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => set('whatsappNumber', e.target.value)}
                placeholder="+221770000000"
                className={inputCls}
                maxLength={50}
              />
            </Field>
            <Field label={t('adminSettingsField_tiktokUrl')}>
              <input
                type="url"
                value={form.tiktokUrl}
                onChange={(e) => set('tiktokUrl', e.target.value)}
                placeholder="https://tiktok.com/@…"
                className={inputCls}
              />
            </Field>
            <Field label={t('adminSettingsField_twitterUrl')}>
              <input
                type="url"
                value={form.twitterUrl}
                onChange={(e) => set('twitterUrl', e.target.value)}
                placeholder="https://x.com/…"
                className={inputCls}
              />
            </Field>
            <Field label={t('adminSettingsField_youtubeUrl')}>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => set('youtubeUrl', e.target.value)}
                placeholder="https://youtube.com/@…"
                className={inputCls}
              />
            </Field>
          </div>
        </Card>

        <Card title={t('adminSettingsSectionBusiness')} icon={<Truck size={18} />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label={t('adminSettingsField_currency')} hint={t('adminSettingsHintCurrency')}>
              <input
                type="text"
                value={form.currency}
                onChange={(e) => set('currency', e.target.value.toUpperCase())}
                className={`${inputCls} uppercase`}
                maxLength={3}
                minLength={3}
                required
              />
            </Field>
            <Field
              label={t('adminSettingsField_defaultTaxRate')}
              hint={t('adminSettingsHintTaxRate')}
            >
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={form.defaultTaxRate}
                  onChange={(e) => set('defaultTaxRate', e.target.value)}
                  className={`${inputCls} pr-8`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </Field>
            <div className="hidden sm:block" />
            <Field label={t('adminSettingsField_homeDeliveryCost')}>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.homeDeliveryCost}
                  onChange={(e) => set('homeDeliveryCost', e.target.value)}
                  className={`${inputCls} pr-14`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">
                  {form.currency}
                </span>
              </div>
            </Field>
            <Field label={t('adminSettingsField_pickupDeliveryCost')}>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.pickupDeliveryCost}
                  onChange={(e) => set('pickupDeliveryCost', e.target.value)}
                  className={`${inputCls} pr-14`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">
                  {form.currency}
                </span>
              </div>
            </Field>
          </div>
        </Card>

        <div className="flex justify-end gap-2 sticky bottom-0 bg-gray-50 dark:bg-gray-950 py-3 -mx-4 sm:-mx-6 px-4 sm:px-6 border-t border-gray-200 dark:border-gray-800">
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            {saving ? t('saving') : t('adminSettingsSave')}
          </Button>
        </div>
      </form>
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'

function Card({ title, icon, children }) {
  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
      <div className="flex items-center gap-2">
        {icon && <span className="text-primary">{icon}</span>}
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
      </div>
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
