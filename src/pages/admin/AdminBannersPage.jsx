import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Image as ImageIcon,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  AlertCircle,
  Save,
  Calendar,
  ExternalLink,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminBannerService } from '../../services/admin/adminBannerService'

const PAGE_SIZE = 20

const SORT_OPTIONS = [
  { value: 'sortOrder-asc', sortBy: 'sortOrder', sortOrder: 'asc' },
  { value: 'createdAt-desc', sortBy: 'createdAt', sortOrder: 'desc' },
  { value: 'title-asc', sortBy: 'title', sortOrder: 'asc' },
  { value: 'startDate-desc', sortBy: 'startDate', sortOrder: 'desc' },
]

export default function AdminBannersPage() {
  const { t, lang } = useLang()
  const [banners, setBanners] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState('')
  const [currentlyActive, setCurrentlyActive] = useState('')
  const [sort, setSort] = useState('sortOrder-asc')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    const sortOpt = SORT_OPTIONS.find((s) => s.value === sort) || SORT_OPTIONS[0]
    adminBannerService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        isActive,
        currentlyActive,
        sortBy: sortOpt.sortBy,
        sortOrder: sortOpt.sortOrder,
      })
      .then(({ banners: items, pagination: pg }) => {
        setBanners(items)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, isActive, currentlyActive, sort])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleSaved = (saved, isNew) => {
    if (isNew) load()
    else setBanners((prev) => prev.map((b) => (b.id === saved.id ? saved : b)))
    setEditing(null)
  }

  const handleDeleted = (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id))
    setDeleteTarget(null)
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminBannersTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminBannersSubtitle')}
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
          <Button onClick={() => setEditing({})}>
            <Plus size={16} />
            {t('adminBannerCreate')}
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('adminBannerSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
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
            label={t('adminBannerFilterSchedule')}
            value={currentlyActive}
            onChange={(v) => {
              setCurrentlyActive(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              { value: 'true', label: t('adminBannerCurrentlyLive') },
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
              label: t(`adminBannerSort_${s.value}`),
            }))}
          />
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
        ) : banners.length === 0 ? (
          <div className="p-10 text-center">
            <ImageIcon size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminBannersEmpty')}</p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {banners.map((b) => {
                const live = isLive(b)
                return (
                  <li key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div
                      className="w-full sm:w-40 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0 relative"
                      style={b.bgColor ? { backgroundColor: b.bgColor } : undefined}
                    >
                      {b.imageUrl ? (
                        <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{b.title}</h3>
                        <ActiveBadge active={b.isActive} t={t} />
                        {live && <LiveBadge t={t} />}
                        <span className="text-xs text-gray-500">
                          {t('adminBannerColOrder')}: {b.sortOrder ?? 0}
                        </span>
                      </div>
                      {b.subtitle && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
                          {b.subtitle}
                        </p>
                      )}
                      <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} /> {scheduleLabel(b, lang, t)}
                        </span>
                        {b.buttonLink && (
                          <a
                            href={b.buttonLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-primary"
                          >
                            <ExternalLink size={12} /> {b.buttonText || b.buttonLink}
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex sm:flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(b)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                        title={t('edit')}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                        title={t('adminBannerDelete')}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            {pagination.totalPages > 1 && (
              <Pager pagination={pagination} loading={loading} onPrev={goPrev} onNext={goNext} t={t} />
            )}
          </>
        )}
      </div>

      {editing && (
        <BannerFormModal
          banner={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeleteBannerModal
          banner={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

function BannerFormModal({ banner, onClose, onSaved }) {
  const { t } = useLang()
  const isEdit = !!banner
  const [form, setForm] = useState({
    title: banner?.title || '',
    subtitle: banner?.subtitle || '',
    buttonText: banner?.buttonText || '',
    buttonLink: banner?.buttonLink || '',
    imageUrl: banner?.imageUrl || '',
    bgColor: banner?.bgColor || '',
    sortOrder: banner?.sortOrder ?? 0,
    isActive: banner?.isActive ?? true,
    startDate: toDateInput(banner?.startDate),
    endDate: toDateInput(banner?.endDate),
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.title.trim().length < 2) {
      setError(t('adminBannerErrTitle'))
      return
    }
    if (!form.imageUrl.trim()) {
      setError(t('adminBannerErrImage'))
      return
    }
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
      setError(t('adminBannerErrDateOrder'))
      return
    }
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      buttonText: form.buttonText.trim() || null,
      buttonLink: form.buttonLink.trim() || null,
      imageUrl: form.imageUrl.trim(),
      bgColor: form.bgColor.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: !!form.isActive,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
    }
    setSaving(true)
    try {
      const saved = isEdit
        ? await adminBannerService.update(banner.id, payload)
        : await adminBannerService.create(payload)
      onSaved(saved, !isEdit)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      onClose={() => !saving && onClose()}
      title={isEdit ? t('adminBannerEditTitle') : t('adminBannerCreateTitle')}
    >
      <form onSubmit={submit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <Field label={t('adminBannerFieldTitle')} required>
          <input
            type="text"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className={inputCls}
            required
            minLength={2}
            autoFocus
          />
        </Field>
        <Field label={t('adminBannerFieldSubtitle')}>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => set('subtitle', e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label={t('adminBannerFieldImage')} required>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => set('imageUrl', e.target.value)}
            placeholder="https://…"
            className={inputCls}
            required
          />
          {form.imageUrl && (
            <div
              className="mt-2 h-28 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden"
              style={form.bgColor ? { backgroundColor: form.bgColor } : undefined}
            >
              <img src={form.imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminBannerFieldButtonText')}>
            <input
              type="text"
              value={form.buttonText}
              onChange={(e) => set('buttonText', e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label={t('adminBannerFieldButtonLink')}>
            <input
              type="text"
              value={form.buttonLink}
              onChange={(e) => set('buttonLink', e.target.value)}
              placeholder="/shop?category=deals"
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminBannerFieldBgColor')} hint={t('adminBannerFieldBgColorHint')}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.bgColor || '#ffffff'}
                onChange={(e) => set('bgColor', e.target.value)}
                className="h-10 w-12 rounded-lg border border-gray-200 dark:border-gray-700 bg-white"
              />
              <input
                type="text"
                value={form.bgColor}
                onChange={(e) => set('bgColor', e.target.value)}
                placeholder="#ffffff"
                className={`${inputCls} flex-1`}
              />
            </div>
          </Field>
          <Field label={t('adminBannerFieldSortOrder')}>
            <input
              type="number"
              step="1"
              value={form.sortOrder}
              onChange={(e) => set('sortOrder', e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminBannerFieldStartDate')}>
            <input
              type="datetime-local"
              value={form.startDate}
              onChange={(e) => set('startDate', e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label={t('adminBannerFieldEndDate')}>
            <input
              type="datetime-local"
              value={form.endDate}
              onChange={(e) => set('endDate', e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => set('isActive', e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          {t('adminProductFieldIsActive')}
        </label>

        {error && (
          <div className="text-sm text-red-600 flex items-start gap-1">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={saving}>
            <Save size={14} />
            {saving ? t('saving') : t('adminProductSave')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function DeleteBannerModal({ banner, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminBannerService.remove(banner.id)
      onDeleted(banner.id)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
      title={t('adminBannerDeleteConfirmTitle')}
      icon={<AlertTriangle size={20} className="text-red-500" />}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
        {t('adminBannerDeleteConfirmMessage')}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
        {banner.title}
      </p>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminBannerDelete')}
        </Button>
      </div>
    </Modal>
  )
}

function Pager({ pagination, loading, onPrev, onNext, t }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-sm">
      <span className="text-gray-500">
        {t('adminPageOf')
          .replace('{page}', pagination.page)
          .replace('{totalPages}', pagination.totalPages)}{' '}
        · {pagination.total}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={pagination.page <= 1 || loading}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
          {t('previous')}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={pagination.page >= pagination.totalPages || loading}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t('next')}
          <ChevronRight size={16} />
        </button>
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
        className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-xl p-6 shadow-xl"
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

function isLive(b) {
  if (!b.isActive) return false
  const now = Date.now()
  if (b.startDate && new Date(b.startDate).getTime() > now) return false
  if (b.endDate && new Date(b.endDate).getTime() < now) return false
  return true
}

function scheduleLabel(b, lang, t) {
  const fmt = (iso) =>
    new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  if (!b.startDate && !b.endDate) return t('adminBannerScheduleAlways')
  if (b.startDate && b.endDate) return `${fmt(b.startDate)} → ${fmt(b.endDate)}`
  if (b.startDate) return `${t('adminBannerScheduleFrom')} ${fmt(b.startDate)}`
  return `${t('adminBannerScheduleUntil')} ${fmt(b.endDate)}`
}

function toDateInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'
