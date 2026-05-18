import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Users,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  ShieldCheck,
  MailCheck,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { adminUserService } from '../../services/admin/adminUserService'

const PAGE_SIZE = 20

const SORT_OPTIONS = [
  { value: 'createdAt-desc', sortBy: 'createdAt', sortOrder: 'desc' },
  { value: 'createdAt-asc', sortBy: 'createdAt', sortOrder: 'asc' },
  { value: 'lastLoginAt-desc', sortBy: 'lastLoginAt', sortOrder: 'desc' },
  { value: 'email-asc', sortBy: 'email', sortOrder: 'asc' },
  { value: 'firstName-asc', sortBy: 'firstName', sortOrder: 'asc' },
]

export default function AdminUsersPage() {
  const { t, lang } = useLang()
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [isActive, setIsActive] = useState('')
  const [emailVerified, setEmailVerified] = useState('')
  const [sort, setSort] = useState('createdAt-desc')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    const sortOpt = SORT_OPTIONS.find((s) => s.value === sort) || SORT_OPTIONS[0]
    adminUserService
      .list({
        page,
        limit: PAGE_SIZE,
        search,
        role,
        isActive,
        emailVerified,
        sortBy: sortOpt.sortBy,
        sortOrder: sortOpt.sortOrder,
      })
      .then(({ users: items, pagination: pg }) => {
        setUsers(items)
        setPagination(pg)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [page, search, role, isActive, emailVerified, sort])

  const submitSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearch('')
    setRole('')
    setIsActive('')
    setEmailVerified('')
    setSort('createdAt-desc')
    setPage(1)
  }

  const handleDeleted = (u) => {
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isActive: false } : x)))
    setDeleteTarget(null)
  }

  const goPrev = () => setPage((p) => Math.max(1, p - 1))
  const goNext = () => setPage((p) => Math.min(pagination.totalPages || 1, p + 1))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('adminUsersTitle')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t('adminUsersSubtitle')}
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
          <Link to="/admin/users/new">
            <Button>
              <Plus size={16} />
              {t('adminUserCreate')}
            </Button>
          </Link>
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
              placeholder={t('adminUserSearchPh')}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {t('search')}
          </Button>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Select
            label={t('adminUserFieldRole')}
            value={role}
            onChange={(v) => {
              setRole(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              { value: 'CUSTOMER', label: t('adminUserRoleCustomer') },
              { value: 'ADMIN', label: t('adminUserRoleAdmin') },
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
          <Select
            label={t('adminUserFilterVerified')}
            value={emailVerified}
            onChange={(v) => {
              setEmailVerified(v)
              setPage(1)
            }}
            options={[
              { value: '', label: t('all') },
              { value: 'true', label: t('adminUserVerified') },
              { value: 'false', label: t('adminUserUnverified') },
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
              label: t(`adminUserSort_${s.value}`),
            }))}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-primary hover:text-primary-dark"
          >
            {t('clearFilters')}
          </button>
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
        ) : users.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('adminUsersEmpty')}</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t('adminUserColUser')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminUserFieldRole')}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t('adminUserColOrders')}
                    </th>
                    <th className="px-4 py-3 font-semibold">{t('adminUserColLastLogin')}</th>
                    <th className="px-4 py-3 font-semibold">{t('adminColState')}</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {users.map((u) => {
                    const isSelf = me?.id === u.id
                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Link to={`/admin/users/${u.id}`} className="flex items-center gap-3 group">
                            <Avatar user={u} />
                            <div className="min-w-0">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary flex items-center gap-2">
                                {u.firstName} {u.lastName}
                                {isSelf && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                                    {t('adminUserYou')}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center gap-1.5">
                                {u.email}
                                {u.emailVerified && (
                                  <MailCheck size={12} className="text-green-600" />
                                )}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <RoleBadge role={u.role} t={t} />
                        </td>
                        <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                          {u._count?.orders ?? 0}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">
                          {u.lastLoginAt ? formatDate(u.lastLoginAt, lang, true) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <ActiveBadge active={u.isActive} t={t} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/admin/users/${u.id}`}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('adminViewDetails')}
                            >
                              <ArrowRight size={16} />
                            </Link>
                            <Link
                              to={`/admin/users/${u.id}/edit`}
                              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                              title={t('edit')}
                            >
                              <Pencil size={16} />
                            </Link>
                            {u.isActive && !isSelf && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                                title={t('adminUserDeactivate')}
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
              {users.map((u) => {
                const isSelf = me?.id === u.id
                return (
                  <li key={u.id} className="p-4 flex items-center gap-3">
                    <Avatar user={u} />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/admin/users/${u.id}`}
                        className="font-medium text-gray-900 dark:text-white"
                      >
                        {u.firstName} {u.lastName}
                      </Link>
                      <div className="text-xs text-gray-500 truncate">{u.email}</div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <RoleBadge role={u.role} t={t} />
                        <ActiveBadge active={u.isActive} t={t} />
                        <span className="text-xs text-gray-500">
                          {u._count?.orders ?? 0} {t('adminUserColOrders').toLowerCase()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <Link
                        to={`/admin/users/${u.id}/edit`}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                      >
                        <Pencil size={16} />
                      </Link>
                      {u.isActive && !isSelf && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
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

      {deleteTarget && (
        <DeleteUserModal
          user={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}

function DeleteUserModal({ user, onClose, onDeleted }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const orderCount = user._count?.orders ?? 0

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await adminUserService.remove(user.id)
      onDeleted(user)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      onClose={() => !busy && onClose()}
      title={t('adminUserDeactivateConfirmTitle')}
      icon={<AlertTriangle size={20} className="text-amber-500" />}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
        {t('adminUserDeactivateConfirmMessage')}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
        {user.firstName} {user.lastName} — {user.email}
      </p>
      {orderCount > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
          {t('adminUserHasOrders').replace('{count}', orderCount)}
        </div>
      )}
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          {t('cancel')}
        </Button>
        <Button type="button" variant="danger" onClick={submit} disabled={busy}>
          {busy ? t('saving') : t('adminUserDeactivate')}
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

function Avatar({ user }) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.firstName}
        className="w-10 h-10 rounded-full object-cover bg-gray-100 dark:bg-gray-800 shrink-0"
      />
    )
  }
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || '?'
  return (
    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
      {initials}
    </div>
  )
}

function RoleBadge({ role, t }) {
  const isAdmin = role === 'ADMIN'
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
        isAdmin
          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
      }`}
    >
      {isAdmin && <ShieldCheck size={12} />}
      {isAdmin ? t('adminUserRoleAdmin') : t('adminUserRoleCustomer')}
    </span>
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

function formatDate(iso, locale, withTime = false) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    })
  } catch {
    return iso
  }
}
