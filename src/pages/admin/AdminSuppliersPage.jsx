import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Truck,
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
  Mail,
  Phone,
  MapPin,
  ShieldAlert,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import {
  adminSupplierService,
  CASUAL_SUPPLIER_NAME,
} from '../../services/admin/adminSupplierService'

const PAGE_SIZE = 20

export default function AdminSuppliersPage() {
  const { t } = useLang()
  const [suppliers, setSuppliers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [isActive, setIsActive] = useState('')
  const [page, setPage] = useState(1)

  const [allSuppliers, setAllSuppliers] = useState([])
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminSupplierService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        city,
        country,
        isActive,
        sortBy: 'name',
        sortOrder: 'asc',
      })
      .then(({ suppliers: items, pagination: pg }) => {
        setSuppliers(items)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // Fetch a broader list for the city/country filter dropdowns.
  const loadAll = () => {
    adminSupplierService
      .list({ limit: 100, sortBy: 'name', sortOrder: 'asc' })
      .then(({ suppliers: items }) => setAllSuppliers(items))
      .catch(() => {})
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, city, country, isActive])
  useEffect(() => { loadAll() }, [])

  const cityOptions = useMemo(() => {
    const set = new Set(allSuppliers.map((s) => s.city).filter(Boolean))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [allSuppliers])

  const countryOptions = useMemo(() => {
    const set = new Set(allSuppliers.map((s) => s.country).filter(Boolean))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [allSuppliers])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleSaved = (saved, isNew) => {
    if (isNew) {
      load()
    } else {
      setSuppliers((prev) => prev.map((s) => (s.id === saved.id ? saved : s)))
    }
    loadAll()
    setEditing(null)
  }

  const handleDeleted = (id) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id))
    setDeleteTarget(null)
    loadAll()
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminSuppliersTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminSuppliersSubtitle')}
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
            {t('adminSupplierCreate')}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex items-start gap-2 text-xs text-primary">
        <ShieldAlert size={14} className="shrink-0 mt-0.5" />
        <span>{t('adminSupplierCasualHint')}</span>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3 items-end">
        <form onSubmit={submitSearch} className="flex flex-1 min-w-[220px] items-center gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('adminSupplierSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>
        <Select
          label={t('adminPickupPointFieldCity')}
          value={city}
          onChange={(v) => {
            setCity(v)
            setPage(1)
          }}
          options={[
            { value: '', label: t('all') },
            ...cityOptions.map((c) => ({ value: c, label: c })),
          ]}
        />
        <Select
          label={t('adminSupplierFieldCountry')}
          value={country}
          onChange={(v) => {
            setCountry(v)
            setPage(1)
          }}
          options={[
            { value: '', label: t('all') },
            ...countryOptions.map((c) => ({ value: c, label: c })),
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
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">{t('loading')}…</div>
        ) : suppliers.length === 0 ? (
          <div className="p-10 text-center">
            <Truck size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminSuppliersEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminBrandColName')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminSupplierColContact')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminSupplierColLocation')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminBrandColProducts')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {suppliers.map((s) => {
                    const isCasual = s.name === CASUAL_SUPPLIER_NAME
                    return (
                      <tr
                        key={s.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Link
                            to={`/admin/suppliers/${s.id}`}
                            className="flex items-center gap-3 group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <Truck size={16} />
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary flex items-center gap-2">
                                {s.name}
                                {isCasual && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                                    {t('adminSupplierDefault')}
                                  </span>
                                )}
                              </div>
                              {s.contactPerson && (
                                <div className="text-xs text-gray-500">{s.contactPerson}</div>
                              )}
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300 text-xs space-y-0.5">
                          {s.contactEmail && (
                            <div className="flex items-center gap-1">
                              <Mail size={12} className="text-gray-400" /> {s.contactEmail}
                            </div>
                          )}
                          {s.contactPhone && (
                            <div className="flex items-center gap-1">
                              <Phone size={12} className="text-gray-400" /> {s.contactPhone}
                            </div>
                          )}
                          {!s.contactEmail && !s.contactPhone && <span>—</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300 text-xs">
                          {(s.city || s.country) ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} className="text-gray-400" />
                              {[s.city, s.country].filter(Boolean).join(', ')}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                          {s._count?.products ?? 0}
                        </td>
                        <td className="px-4 py-3">
                          <ActiveBadge active={s.isActive} t={t} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/admin/suppliers/${s.id}`}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('adminViewDetails')}
                            >
                              <ArrowRight size={16} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEditing(s)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('edit')}
                            >
                              <Pencil size={16} />
                            </button>
                            {!isCasual && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(s)}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                                title={t('adminSupplierDelete')}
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
              {suppliers.map((s) => {
                const isCasual = s.name === CASUAL_SUPPLIER_NAME
                return (
                  <li key={s.id} className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Truck size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/admin/suppliers/${s.id}`}
                        className="font-medium text-gray-900 dark:text-white"
                      >
                        {s.name}
                      </Link>
                      {isCasual && (
                        <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          {t('adminSupplierDefault')}
                        </span>
                      )}
                      <div className="text-xs text-gray-500 flex items-center gap-2 flex-wrap mt-0.5">
                        <span>{s._count?.products ?? 0} {t('adminBrandColProducts').toLowerCase()}</span>
                        <ActiveBadge active={s.isActive} t={t} />
                      </div>
                      {(s.city || s.country) && (
                        <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <MapPin size={12} /> {[s.city, s.country].filter(Boolean).join(', ')}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(s)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                      >
                        <Pencil size={16} />
                      </button>
                      {!isCasual && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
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
        <SupplierFormModal
          supplier={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeleteSupplierModal
          supplier={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

export function SupplierFormModal({ supplier, onClose, onSaved }) {
  const { t } = useLang()
  const isEdit = !!supplier
  const isCasual = supplier?.name === CASUAL_SUPPLIER_NAME
  const [form, setForm] = useState({
    name: supplier?.name || '',
    contactPerson: supplier?.contactPerson || '',
    contactEmail: supplier?.contactEmail || '',
    contactPhone: supplier?.contactPhone || '',
    address: supplier?.address || '',
    city: supplier?.city || '',
    country: supplier?.country || '',
    notes: supplier?.notes || '',
    isActive: supplier?.isActive ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.name.trim().length < 2) {
      setError(t('adminSupplierErrName'))
      return
    }
    if (form.contactEmail && !/^\S+@\S+\.\S+$/.test(form.contactEmail.trim())) {
      setError(t('adminSettingsErrEmail'))
      return
    }
    const payload = {
      name: form.name.trim(),
      contactPerson: form.contactPerson.trim() || null,
      contactEmail: form.contactEmail.trim() || null,
      contactPhone: form.contactPhone.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      country: form.country.trim() || null,
      notes: form.notes.trim() || null,
      isActive: !!form.isActive,
    }
    setSaving(true)
    try {
      const saved = isEdit
        ? await adminSupplierService.update(supplier.id, payload)
        : await adminSupplierService.create(payload)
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
      title={isEdit ? t('adminSupplierEditTitle') : t('adminSupplierCreateTitle')}
    >
      <form onSubmit={submit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <Field label={t('adminBrandFieldName')} required>
          <input
            type="text"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className={inputCls}
            required
            minLength={2}
            maxLength={150}
            autoFocus
            disabled={isCasual}
          />
          {isCasual && (
            <span className="block text-xs text-amber-600 dark:text-amber-400 mt-1">
              {t('adminSupplierCasualNameLocked')}
            </span>
          )}
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminSupplierFieldContactPerson')}>
            <input
              type="text"
              value={form.contactPerson}
              onChange={(e) => set('contactPerson', e.target.value)}
              className={inputCls}
              maxLength={150}
            />
          </Field>
          <Field label={t('adminSupplierFieldContactPhone')}>
            <input
              type="tel"
              value={form.contactPhone}
              onChange={(e) => set('contactPhone', e.target.value)}
              className={inputCls}
              maxLength={50}
            />
          </Field>
        </div>
        <Field label={t('adminSupplierFieldContactEmail')}>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => set('contactEmail', e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label={t('adminPickupPointFieldAddress')}>
          <input
            type="text"
            value={form.address}
            onChange={(e) => set('address', e.target.value)}
            className={inputCls}
            maxLength={255}
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminPickupPointFieldCity')}>
            <input
              type="text"
              value={form.city}
              onChange={(e) => set('city', e.target.value)}
              className={inputCls}
              maxLength={100}
            />
          </Field>
          <Field label={t('adminSupplierFieldCountry')}>
            <input
              type="text"
              value={form.country}
              onChange={(e) => set('country', e.target.value)}
              className={inputCls}
              maxLength={100}
            />
          </Field>
        </div>
        <Field label={t('adminSupplierFieldNotes')}>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            className={`${inputCls} resize-y`}
            maxLength={1000}
          />
        </Field>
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

function DeleteSupplierModal({ supplier, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const productCount = supplier._count?.products ?? 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminSupplierService.remove(supplier.id)
      onDeleted(supplier.id)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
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
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminSupplierDelete')}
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
        className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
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

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed'
