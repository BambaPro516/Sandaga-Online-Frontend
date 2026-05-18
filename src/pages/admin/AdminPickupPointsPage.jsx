import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Store,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  AlertCircle,
  Save,
  RotateCcw,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { adminPickupPointService } from '../../services/admin/adminPickupPointService'

const PAGE_SIZE = 20

export default function AdminPickupPointsPage() {
  const { t } = useLang()
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [isActive, setIsActive] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [reactivating, setReactivating] = useState(null)

  // Keep a separate cache of all known cities for the city filter.
  const [allCities, setAllCities] = useState([])

  const load = () => {
    setLoading(true)
    setError(null)
    adminPickupPointService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        city,
        isActive,
        sortBy: 'name',
        sortOrder: 'asc',
      })
      .then(({ pickupPoints, pagination: pg }) => {
        setItems(pickupPoints)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // Build the city filter from a larger unfiltered fetch.
  const loadCities = () => {
    adminPickupPointService
      .list({ limit: 100, sortBy: 'city', sortOrder: 'asc' })
      .then(({ pickupPoints }) => {
        const set = new Set(pickupPoints.map((p) => p.city).filter(Boolean))
        setAllCities([...set].sort((a, b) => a.localeCompare(b)))
      })
      .catch(() => {})
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, city, isActive])
  useEffect(() => { loadCities() }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleSaved = (saved, isNew) => {
    if (isNew) {
      load()
    } else {
      setItems((prev) => prev.map((p) => (p.id === saved.id ? saved : p)))
    }
    loadCities()
    setEditing(null)
  }

  const handleDeleted = (pp) => {
    setItems((prev) => prev.map((p) => (p.id === pp.id ? { ...p, isActive: false } : p)))
    setDeleteTarget(null)
  }

  const reactivate = async (pp) => {
    setReactivating(pp.id)
    try {
      const updated = await adminPickupPointService.update(pp.id, { isActive: true })
      setItems((prev) => prev.map((p) => (p.id === pp.id ? updated : p)))
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setReactivating(null)
    }
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  const cityOptions = useMemo(() => {
    return allCities.map((c) => ({ value: c, label: c }))
  }, [allCities])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminPickupPointsTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminPickupPointsSubtitle')}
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
            {t('adminPickupPointCreate')}
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3 items-end">
        <form onSubmit={submitSearch} className="flex flex-1 min-w-[220px] items-center gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('adminPickupPointSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>
        <label className="block">
          <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
            {t('adminPickupPointFieldCity')}
          </span>
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value)
              setPage(1)
            }}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{t('all')}</option>
            {cityOptions.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
            {t('adminFilterActive')}
          </span>
          <select
            value={isActive}
            onChange={(e) => {
              setIsActive(e.target.value)
              setPage(1)
            }}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{t('all')}</option>
            <option value="true">{t('adminFilterOnlyActive')}</option>
            <option value="false">{t('adminFilterOnlyInactive')}</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">{t('loading')}…</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <Store size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminPickupPointsEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminBrandColName')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminPickupPointColAddress')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminPickupPointFieldCity')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminPickupPointFieldPhone')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminPickupPointColOrders')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {items.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <Store size={16} />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{p.address}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{p.city}</td>
                      <td className="px-4 py-3 text-gray-500">{p.phone || '—'}</td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                        {p._count?.orders ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <ActiveBadge active={p.isActive} t={t} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(p)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                            title={t('edit')}
                          >
                            <Pencil size={16} />
                          </button>
                          {p.isActive ? (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                              title={t('adminPickupPointDeactivate')}
                            >
                              <Trash2 size={16} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => reactivate(p)}
                              disabled={reactivating === p.id}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50"
                              title={t('adminPickupPointReactivate')}
                            >
                              <RotateCcw size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {items.map((p) => (
                <li key={p.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Store size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900 dark:text-white">{p.name}</span>
                        <ActiveBadge active={p.isActive} t={t} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1 flex items-start gap-1">
                        <MapPin size={12} className="mt-0.5 shrink-0" />
                        <span>{p.address}, {p.city}</span>
                      </div>
                      {p.phone && (
                        <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <Phone size={12} /> {p.phone}
                        </div>
                      )}
                      <div className="text-xs text-gray-500 mt-0.5">
                        {p._count?.orders ?? 0} {t('adminPickupPointColOrders').toLowerCase()}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                      >
                        <Pencil size={16} />
                      </button>
                      {p.isActive ? (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => reactivate(p)}
                          disabled={reactivating === p.id}
                          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50"
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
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
        <PickupPointFormModal
          pickupPoint={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeletePickupPointModal
          pickupPoint={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

function PickupPointFormModal({ pickupPoint, onClose, onSaved }) {
  const { t } = useLang()
  const isEdit = !!pickupPoint
  const [name, setName] = useState(pickupPoint?.name || '')
  const [address, setAddress] = useState(pickupPoint?.address || '')
  const [city, setCity] = useState(pickupPoint?.city || '')
  const [phone, setPhone] = useState(pickupPoint?.phone || '')
  const [isActive, setIsActive] = useState(pickupPoint?.isActive ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (name.trim().length < 2) {
      setError(t('adminPickupPointErrName'))
      return
    }
    if (address.trim().length < 2) {
      setError(t('adminPickupPointErrAddress'))
      return
    }
    if (city.trim().length < 2) {
      setError(t('adminPickupPointErrCity'))
      return
    }
    const payload = {
      name: name.trim(),
      address: address.trim(),
      city: city.trim(),
      phone: phone.trim() || null,
      isActive,
    }
    setSaving(true)
    try {
      const saved = isEdit
        ? await adminPickupPointService.update(pickupPoint.id, payload)
        : await adminPickupPointService.create(payload)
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
      title={isEdit ? t('adminPickupPointEditTitle') : t('adminPickupPointCreateTitle')}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('adminPickupPointFieldName')} required>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            required
            minLength={2}
            maxLength={150}
            autoFocus
          />
        </Field>
        <Field label={t('adminPickupPointFieldAddress')} required>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputCls}
            required
            minLength={2}
            maxLength={255}
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminPickupPointFieldCity')} required>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputCls}
              required
              minLength={2}
              maxLength={100}
            />
          </Field>
          <Field label={t('adminPickupPointFieldPhone')}>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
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

function DeletePickupPointModal({ pickupPoint, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const orderCount = pickupPoint._count?.orders ?? 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminPickupPointService.remove(pickupPoint.id)
      onDeleted(pickupPoint)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
      title={t('adminPickupPointDeactivateConfirmTitle')}
      icon={<AlertTriangle size={20} className="text-amber-500" />}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
        {t('adminPickupPointDeactivateConfirmMessage')}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
        {pickupPoint.name} — {pickupPoint.city}
      </p>
      {orderCount > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
          {t('adminPickupPointHasOrders').replace('{count}', orderCount)}
        </div>
      )}
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminPickupPointDeactivate')}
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

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'
