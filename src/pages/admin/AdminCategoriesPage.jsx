import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  FolderTree,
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
import { adminCategoryService } from '../../services/admin/adminCategoryService'

const PAGE_SIZE = 50

function slugify(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function AdminCategoriesPage() {
  const { t } = useLang()
  const [categories, setCategories] = useState([])
  const [allCategories, setAllCategories] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [parentFilter, setParentFilter] = useState('')
  const [isActive, setIsActive] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [reactivating, setReactivating] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminCategoryService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        parentId: parentFilter,
        isActive,
        sortBy: 'sortOrder',
        sortOrder: 'asc',
      })
      .then(({ categories: items, pagination: pg }) => {
        setCategories(items)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // Load full unfiltered list once, for the parent dropdown in the form.
  const loadAll = () => {
    adminCategoryService
      .list({ limit: 200, sortBy: 'name', sortOrder: 'asc' })
      .then(({ categories: items }) => setAllCategories(items))
      .catch(() => {})
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, parentFilter, isActive])
  useEffect(() => { loadAll() }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleSaved = (cat, isNew) => {
    if (isNew) {
      load()
    } else {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)))
    }
    loadAll()
    setEditing(null)
  }

  const handleDeleted = (cat) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, isActive: false } : c)),
    )
    setDeleteTarget(null)
  }

  const reactivate = async (cat) => {
    setReactivating(cat.id)
    try {
      const updated = await adminCategoryService.update(cat.id, { isActive: true })
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? updated : c)))
      loadAll()
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setReactivating(null)
    }
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminCategoriesTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminCategoriesSubtitle')}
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
            {t('adminCategoryCreate')}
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
              placeholder={t('adminCategorySearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>
        <label className="block">
          <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
            {t('adminCategoryParent')}
          </span>
          <select
            value={parentFilter}
            onChange={(e) => {
              setParentFilter(e.target.value)
              setPage(1)
            }}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{t('all')}</option>
            <option value="root">{t('adminCategoryRootOnly')}</option>
            {allCategories
              .filter((c) => c.isActive)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">
            <FolderTree size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminCategoriesEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminBrandColName')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminBrandColSlug')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminCategoryParent')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminCategoryColChildren')}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminBrandColProducts')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {categories.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {c.imageUrl ? (
                              <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                            ) : c.icon ? (
                              <span className="text-base">{c.icon}</span>
                            ) : (
                              <FolderTree size={16} className="text-gray-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white">{c.name}</div>
                            {c.description && (
                              <div className="text-xs text-gray-500 line-clamp-1">
                                {c.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                          {c.slug}
                        </code>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        {c.parent?.name || (
                          <span className="text-xs text-gray-400">{t('adminCategoryRoot')}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                        {c._count?.children ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                        {c._count?.products ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <ActiveBadge active={c.isActive} t={t} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(c)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                            title={t('edit')}
                          >
                            <Pencil size={16} />
                          </button>
                          {c.isActive ? (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                              title={t('adminCategoryDeactivate')}
                            >
                              <Trash2 size={16} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => reactivate(c)}
                              disabled={reactivating === c.id}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50"
                              title={t('adminCategoryReactivate')}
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
              {categories.map((c) => (
                <li key={c.id} className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center">
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                    ) : (
                      <FolderTree size={16} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white">{c.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                      {c.parent?.name && <span>↳ {c.parent.name}</span>}
                      <span>{c._count?.products ?? 0} {t('adminBrandColProducts').toLowerCase()}</span>
                      <ActiveBadge active={c.isActive} t={t} />
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                    >
                      <Pencil size={16} />
                    </button>
                    {c.isActive ? (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => reactivate(c)}
                        disabled={reactivating === c.id}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50"
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}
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
        <CategoryFormModal
          category={editing.id ? editing : null}
          allCategories={allCategories}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeleteCategoryModal
          category={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

function CategoryFormModal({ category, allCategories, onClose, onSaved }) {
  const { t } = useLang()
  const isEdit = !!category
  const [name, setName] = useState(category?.name || '')
  const [slug, setSlug] = useState(category?.slug || '')
  const [slugTouched, setSlugTouched] = useState(isEdit)
  const [description, setDescription] = useState(category?.description || '')
  const [icon, setIcon] = useState(category?.icon || '')
  const [imageUrl, setImageUrl] = useState(category?.imageUrl || '')
  const [parentId, setParentId] = useState(category?.parentId || '')
  const [sortOrder, setSortOrder] = useState(category?.sortOrder ?? 0)
  const [isActive, setIsActive] = useState(category?.isActive ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const parentOptions = allCategories.filter((c) => !category || c.id !== category.id)

  const handleNameChange = (v) => {
    setName(v)
    if (!slugTouched) setSlug(slugify(v))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (name.trim().length < 2) {
      setError(t('adminCategoryErrName'))
      return
    }
    if (!slug.trim()) {
      setError(t('adminCategoryErrSlug'))
      return
    }
    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      icon: icon.trim() || null,
      imageUrl: imageUrl.trim() || null,
      parentId: parentId || null,
      sortOrder: Number(sortOrder) || 0,
      isActive,
    }
    setSaving(true)
    try {
      const saved = isEdit
        ? await adminCategoryService.update(category.id, payload)
        : await adminCategoryService.create(payload)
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
      title={isEdit ? t('adminCategoryEditTitle') : t('adminCategoryCreateTitle')}
    >
      <form onSubmit={submit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <Field label={t('adminBrandFieldName')} required>
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            className={inputCls}
            required
            minLength={2}
            autoFocus
          />
        </Field>
        <Field label={t('adminBrandFieldSlug')} required hint={t('adminProductFieldSlugHint')}>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true)
              setSlug(e.target.value)
            }}
            className={inputCls}
            required
          />
        </Field>
        <Field label={t('adminProductFieldDescription')}>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputCls} resize-y`}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('adminCategoryParent')}>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className={inputCls}
            >
              <option value="">{t('adminCategoryRoot')}</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('adminCategoryFieldSortOrder')}>
            <input
              type="number"
              step="1"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t('adminCategoryFieldIcon')} hint={t('adminCategoryFieldIconHint')}>
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className={inputCls}
              placeholder="📱"
            />
          </Field>
          <Field label={t('adminCategoryFieldImage')}>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…"
              className={inputCls}
            />
          </Field>
        </div>
        {imageUrl && (
          <div className="w-20 h-20 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <img src={imageUrl} alt="" className="w-full h-full object-cover" />
          </div>
        )}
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

function DeleteCategoryModal({ category, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const productCount = category._count?.products ?? 0
  const childrenCount = category._count?.children ?? 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminCategoryService.remove(category.id)
      onDeleted(category)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
      title={t('adminCategoryDeactivateConfirmTitle')}
      icon={<AlertTriangle size={20} className="text-amber-500" />}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
        {t('adminCategoryDeactivateConfirmMessage')}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
        {category.name}
      </p>
      {(productCount > 0 || childrenCount > 0) && (
        <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200 space-y-1">
          {productCount > 0 && (
            <div>
              {t('adminCategoryHasProducts').replace('{count}', productCount)}
            </div>
          )}
          {childrenCount > 0 && (
            <div>
              {t('adminCategoryHasChildren').replace('{count}', childrenCount)}
            </div>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminCategoryDeactivate')}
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

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary'
