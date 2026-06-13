import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  BadgePercent,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  AlertCircle,
  Save,
  Calendar,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminDealService } from '../../services/admin/adminDealService'

const PAGE_SIZE = 20

const SORT_OPTIONS = [
  { value: 'startDate-desc', sortBy: 'startDate', sortOrder: 'desc' },
  { value: 'startDate-asc', sortBy: 'startDate', sortOrder: 'asc' },
  { value: 'endDate-asc', sortBy: 'endDate', sortOrder: 'asc' },
  { value: 'createdAt-desc', sortBy: 'createdAt', sortOrder: 'desc' },
  { value: 'title-asc', sortBy: 'title', sortOrder: 'asc' },
]

export default function AdminDealsPage() {
  const { t, lang } = useLang()
  const [deals, setDeals] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState('')
  const [currentlyActive, setCurrentlyActive] = useState('')
  const [sort, setSort] = useState('startDate-desc')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    const sortOpt = SORT_OPTIONS.find((s) => s.value === sort) || SORT_OPTIONS[0]
    adminDealService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        isActive,
        currentlyActive,
        sortBy: sortOpt.sortBy,
        sortOrder: sortOpt.sortOrder,
      })
      .then(({ deals: items, pagination: pg }) => {
        setDeals(items)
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
    else setDeals((prev) => prev.map((d) => (d.id === saved.id ? saved : d)))
    setEditing(null)
  }

  const handleDeleted = (id) => {
    setDeals((prev) => prev.filter((d) => d.id !== id))
    setDeleteTarget(null)
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminDealsTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminDealsSubtitle')}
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
            {t('adminDealCreate')}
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
              placeholder={t('adminDealSearchPh')}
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
              { value: 'true', label: t('adminDealCurrentlyLive') },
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
              label: t(`adminDealSort_${s.value}`),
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
        ) : deals.length === 0 ? (
          <div className="p-10 text-center">
            <BadgePercent size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminDealsEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminDealColTitle')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminDealColSchedule')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminDealColProducts')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {deals.map((d) => (
                    <tr
                      key={d.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/deals/${d.id}`}
                          className="font-medium text-gray-900 dark:text-white hover:text-primary"
                        >
                          {d.title}
                        </Link>
                        {d.description && (
                          <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                            {d.description}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <ScheduleCell deal={d} lang={lang} />
                      </td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                        {d._count?.products ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <ActiveBadge active={d.isActive} t={t} />
                          {isLive(d) && <LiveBadge t={t} />}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/deals/${d.id}`}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                            title={t('adminViewDetails')}
                          >
                            <ArrowRight size={16} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEditing(d)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                            title={t('edit')}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(d)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                            title={t('adminDealDelete')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {deals.map((d) => (
                <li key={d.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <BadgePercent size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/admin/deals/${d.id}`}
                        className="font-medium text-gray-900 dark:text-white"
                      >
                        {d.title}
                      </Link>
                      <div className="text-xs text-gray-500 mt-0.5">
                        <ScheduleCell deal={d} lang={lang} />
                      </div>
                      <div className="flex items-center flex-wrap gap-2 mt-1.5">
                        <ActiveBadge active={d.isActive} t={t} />
                        {isLive(d) && <LiveBadge t={t} />}
                        <span className="text-xs text-gray-500">
                          {d._count?.products ?? 0} {t('adminDealColProducts').toLowerCase()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(d)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(d)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 && (
              <Pager pagination={pagination} loading={loading} onPrev={goPrev} onNext={goNext} t={t} />
            )}
          </>
        )}
      </div>

      {editing && (
        <DealFormModal
          deal={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeleteDealModal
          deal={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

export function DealFormModal({ deal, onClose, onSaved }) {
  const { t } = useLang()
  const isEdit = !!deal
  const [form, setForm] = useState({
    title: deal?.title || '',
    description: deal?.description || '',
    startDate: toDateInput(deal?.startDate),
    endDate: toDateInput(deal?.endDate),
    isActive: deal?.isActive ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.title.trim().length < 2) {
      setError(t('adminDealErrTitle'))
      return
    }
    if (!form.startDate || !form.endDate) {
      setError(t('adminDealErrDatesRequired'))
      return
    }
    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError(t('adminDealErrDateOrder'))
      return
    }
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      isActive: !!form.isActive,
    }
    setSaving(true)
    try {
      const saved = isEdit
        ? await adminDealService.update(deal.id, payload)
        : await adminDealService.create(payload)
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
      title={isEdit ? t('adminDealEditTitle') : t('adminDealCreateTitle')}
    >
      <form onSubmit={submit} className="space-y-4">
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
        <Field label={t('adminProductFieldDescription')}>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className={`${inputCls} resize-y`}
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminBannerFieldStartDate')} required>
            <input
              type="datetime-local"
              value={form.startDate}
              onChange={(e) => set('startDate', e.target.value)}
              className={inputCls}
              required
            />
          </Field>
          <Field label={t('adminBannerFieldEndDate')} required>
            <input
              type="datetime-local"
              value={form.endDate}
              onChange={(e) => set('endDate', e.target.value)}
              className={inputCls}
              required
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

function DeleteDealModal({ deal, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const productCount = deal._count?.products ?? 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminDealService.remove(deal.id)
      onDeleted(deal.id)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
      title={t('adminDealDeleteConfirmTitle')}
      icon={<AlertTriangle size={20} className="text-red-500" />}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
        {t('adminDealDeleteConfirmMessage')}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
        {deal.title}
      </p>
      {productCount > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
          {t('adminDealDeleteProductsWarning').replace('{count}', productCount)}
        </div>
      )}
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminDealDelete')}
        </Button>
      </div>
    </Modal>
  )
}

function ScheduleCell({ deal, lang }) {
  const fmt = (iso) =>
    new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  return (
    <span className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
      <Calendar size={12} className="text-gray-400" />
      {fmt(deal.startDate)} → {fmt(deal.endDate)}
    </span>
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
        className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg p-6 shadow-xl"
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

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </span>
      {children}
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

function isLive(d) {
  if (!d.isActive) return false
  const now = Date.now()
  if (!d.startDate || !d.endDate) return false
  return new Date(d.startDate).getTime() <= now && new Date(d.endDate).getTime() >= now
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
