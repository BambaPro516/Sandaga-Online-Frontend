import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MapPin,
  Package,
  Heart,
  ShoppingBag,
  MailCheck,
  MailX,
  Phone,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  X,
  RotateCcw,
  Star,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { adminUserService } from '../../services/admin/adminUserService'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'

export default function AdminUserDetailPage() {
  const { id } = useParams()
  const { t, lang } = useLang()
  const { user: me } = useAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    adminUserService
      .getOne(id)
      .then((data) => {
        setUser(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message || t('genericError'))
        setLoading(false)
      })
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [id])

  const isSelf = me?.id === user?.id

  const reactivate = async () => {
    setBusy(true)
    setActionError(null)
    try {
      const updated = await adminUserService.update(user.id, { isActive: true })
      setUser((prev) => ({ ...(prev || {}), ...updated }))
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  const submitDeactivate = async () => {
    setBusy(true)
    setActionError(null)
    try {
      await adminUserService.remove(user.id)
      setUser((prev) => ({ ...(prev || {}), isActive: false }))
      setConfirmDelete(false)
    } catch (e) {
      setActionError(e.message || t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="text-gray-500">{t('loading')}…</p>
  if (error || !user) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('adminUserNotFound')}</p>
        <Link to="/admin/users">
          <Button variant="outline">{t('adminNavUsers')}</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link
        to="/admin/users"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {t('adminNavUsers')}
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar user={user} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {user.firstName} {user.lastName}
              </h1>
              <RoleBadge role={user.role} t={t} />
              <ActiveBadge active={user.isActive} t={t} />
              {isSelf && (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                  {t('adminUserYou')}
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300 mt-2 space-y-1">
              <div className="flex items-center gap-2">
                {user.emailVerified ? (
                  <MailCheck size={14} className="text-green-600" />
                ) : (
                  <MailX size={14} className="text-amber-500" />
                )}
                {user.email}
                <span className="text-xs text-gray-500">
                  {user.emailVerified ? t('adminUserVerified') : t('adminUserUnverified')}
                </span>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" />
                  {user.phone}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-gray-400" />
                {t('adminUserJoined')}: {formatDate(user.createdAt, lang)}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-gray-400" />
                {t('adminUserLastLogin')}:{' '}
                {user.lastLoginAt ? formatDate(user.lastLoginAt, lang, true) : '—'}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <Link to={`/admin/users/${user.id}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil size={14} />
                {t('edit')}
              </Button>
            </Link>
            {user.isActive && !isSelf && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                disabled={busy}
              >
                <Trash2 size={14} />
                {t('adminUserDeactivate')}
              </Button>
            )}
            {!user.isActive && (
              <Button
                variant="secondary"
                size="sm"
                onClick={reactivate}
                disabled={busy}
              >
                <RotateCcw size={14} />
                {busy ? t('saving') : t('adminUserReactivate')}
              </Button>
            )}
          </div>
        </div>

        {actionError && (
          <div className="mt-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-2.5 text-sm text-red-700 dark:text-red-300">
            {actionError}
          </div>
        )}

        <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile icon={ShoppingBag} label={t('adminUserStatOrders')} value={user._count?.orders ?? 0} />
          <StatTile icon={MapPin} label={t('adminUserStatAddresses')} value={user._count?.addresses ?? 0} />
          <StatTile icon={Heart} label={t('adminUserStatWishlist')} value={user._count?.wishlistItems ?? 0} />
          <StatTile icon={Star} label={t('adminUserStatReviews')} value={user._count?.reviews ?? 0} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Section
          title={t('adminUserRecentOrders')}
          icon={<Package size={18} />}
          className="lg:col-span-2"
        >
          {(!user.orders || user.orders.length === 0) ? (
            <p className="text-sm text-gray-500">{t('noOrdersYet')}</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {user.orders.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/admin/orders/${o.id}`}
                    className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 -mx-2 px-2 rounded-lg"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <ShoppingBag size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-gray-900 dark:text-white">
                          {o.orderNumber}
                        </span>
                        <OrderStatusBadge status={o.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {formatDate(o.createdAt, lang)} ·{' '}
                        {t(`payStatus_${o.paymentStatus}`)}
                      </div>
                    </div>
                    <span className="font-semibold text-primary text-sm">
                      {Number(o.totalAmount).toLocaleString()} FCFA
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title={t('adminUserAddresses')} icon={<MapPin size={18} />}>
          {(!user.addresses || user.addresses.length === 0) ? (
            <p className="text-sm text-gray-500">{t('noAddressesYet')}</p>
          ) : (
            <ul className="space-y-3">
              {user.addresses.map((a) => (
                <li
                  key={a.id}
                  className="text-sm rounded-lg border border-gray-100 dark:border-gray-800 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {a.label || a.firstName + ' ' + a.lastName}
                    </div>
                    {a.isDefault && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                        {t('default')}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 space-y-0.5">
                    <div>{a.street}</div>
                    <div>
                      {a.zipCode} {a.city}
                      {a.state ? `, ${a.state}` : ''}
                    </div>
                    <div>{a.country}</div>
                    {a.phone && <div className="text-gray-500">{a.phone}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {confirmDelete && (
        <Modal
          onClose={() => !busy && setConfirmDelete(false)}
          title={t('adminUserDeactivateConfirmTitle')}
          icon={<AlertTriangle size={20} className="text-amber-500" />}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            {t('adminUserDeactivateConfirmMessage')}
          </p>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-4">
            {user.firstName} {user.lastName} — {user.email}
          </p>
          {actionError && <p className="text-sm text-red-600 mb-4">{actionError}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)} disabled={busy}>
              {t('cancel')}
            </Button>
            <Button type="button" variant="danger" onClick={submitDeactivate} disabled={busy}>
              {busy ? t('saving') : t('adminUserDeactivate')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Section({ title, icon, className = '', children }) {
  return (
    <section
      className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 ${className}`}
    >
      <div className="flex items-center gap-2 mb-4">
        {icon && <span className="text-primary">{icon}</span>}
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function StatTile({ icon, label, value }) {
  const IconCmp = icon
  return (
    <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
      <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wide">
        <IconCmp size={14} className="text-primary" />
        {label}
      </div>
      <div className="mt-1 text-xl font-bold text-gray-900 dark:text-white">{value}</div>
    </div>
  )
}

function Avatar({ user, size = 'md' }) {
  const sizes = {
    md: { box: 'w-10 h-10 text-sm', img: 'w-10 h-10' },
    lg: { box: 'w-20 h-20 text-2xl', img: 'w-20 h-20' },
  }
  const s = sizes[size] || sizes.md
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.firstName}
        className={`${s.img} rounded-full object-cover bg-gray-100 dark:bg-gray-800 shrink-0`}
      />
    )
  }
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || '?'
  return (
    <div
      className={`${s.box} rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0`}
    >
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
