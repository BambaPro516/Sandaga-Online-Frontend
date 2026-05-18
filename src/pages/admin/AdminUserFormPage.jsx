import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, AlertCircle, Eye, EyeOff } from 'lucide-react'
import Button from '../../components/ui/Button'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { adminUserService } from '../../services/admin/adminUserService'

const PHONE_PATTERN = /^(77|78|76|70|71|33)[0-9]{7}$/

const EMPTY = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  phone: '',
  avatarUrl: '',
  role: 'CUSTOMER',
  isActive: true,
  emailVerified: false,
}

export default function AdminUserFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { t } = useLang()
  const { user: me } = useAuth()

  const [form, setForm] = useState(EMPTY)
  const [originalRole, setOriginalRole] = useState('CUSTOMER')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [showPassword, setShowPassword] = useState(false)

  const isSelf = isEdit && me?.id === id

  useEffect(() => {
    if (!isEdit) return
    let cancelled = false
    adminUserService
      .getOne(id)
      .then((u) => {
        if (cancelled) return
        setForm({
          email: u.email || '',
          password: '',
          firstName: u.firstName || '',
          lastName: u.lastName || '',
          phone: u.phone || '',
          avatarUrl: u.avatarUrl || '',
          role: u.role || 'CUSTOMER',
          isActive: u.isActive ?? true,
          emailVerified: u.emailVerified ?? false,
        })
        setOriginalRole(u.role || 'CUSTOMER')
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

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError(t('adminUserErrEmail'))
      return
    }
    if (form.firstName.trim().length < 2) {
      setError(t('adminUserErrFirstName'))
      return
    }
    if (form.lastName.trim().length < 2) {
      setError(t('adminUserErrLastName'))
      return
    }
    if (!isEdit && form.password.length < 6) {
      setError(t('adminUserErrPassword'))
      return
    }
    if (isEdit && form.password && form.password.length < 6) {
      setError(t('adminUserErrPassword'))
      return
    }
    if (form.phone && !PHONE_PATTERN.test(form.phone.trim())) {
      setError(t('adminUserErrPhone'))
      return
    }

    const payload = {
      email: form.email.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim() || null,
      avatarUrl: form.avatarUrl.trim() || null,
      role: form.role,
      isActive: !!form.isActive,
      emailVerified: !!form.emailVerified,
    }
    if (form.password) payload.password = form.password
    // On create, password is mandatory regardless.
    if (!isEdit) payload.password = form.password

    setSaving(true)
    try {
      const result = isEdit
        ? await adminUserService.update(id, payload)
        : await adminUserService.create(payload)
      const targetId = result?.id || id
      navigate(`/admin/users/${targetId}`)
    } catch (e) {
      setError(e.message || t('genericError'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-gray-500">{t('loading')}…</p>

  // Self-protection: backend rejects (1) self-demote from ADMIN and (2) self-deactivate.
  // Mirror that in the UI to prevent confusing 400s.
  const roleLockedToAdmin = isSelf && originalRole === 'ADMIN'
  const activeLocked = isSelf

  return (
    <div className="space-y-5 max-w-3xl">
      <Link
        to={isEdit ? `/admin/users/${id}` : '/admin/users'}
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
      >
        <ArrowLeft size={16} /> {isEdit ? t('adminUserBackToDetail') : t('adminNavUsers')}
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {isEdit ? t('adminUserEditTitle') : t('adminUserCreateTitle')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {isEdit ? t('adminUserEditSubtitle') : t('adminUserCreateSubtitle')}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title={t('adminUserSectionIdentity')}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('firstName')} required>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => set('firstName', e.target.value)}
                className={inputCls}
                required
                minLength={2}
              />
            </Field>
            <Field label={t('lastName')} required>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => set('lastName', e.target.value)}
                className={inputCls}
                required
                minLength={2}
              />
            </Field>
          </div>
          <Field label={t('avatarUrl')} hint={t('adminUserAvatarHint')}>
            <input
              type="url"
              value={form.avatarUrl}
              onChange={(e) => set('avatarUrl', e.target.value)}
              placeholder="https://…"
              className={inputCls}
            />
            {form.avatarUrl && (
              <div className="mt-2 w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img src={form.avatarUrl} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          </Field>
        </Card>

        <Card title={t('adminUserSectionContact')}>
          <Field label={t('email')} required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              className={inputCls}
              required
              maxLength={255}
            />
          </Field>
          <Field label={t('phone')} hint={t('adminUserPhoneHint')}>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="77XXXXXXX"
              className={inputCls}
            />
          </Field>
        </Card>

        <Card title={t('adminUserSectionSecurity')}>
          <Field
            label={isEdit ? t('adminUserNewPassword') : t('passwordPlaceholder')}
            required={!isEdit}
            hint={isEdit ? t('adminUserPasswordEditHint') : t('adminUserPasswordCreateHint')}
          >
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                className={`${inputCls} pr-10`}
                required={!isEdit}
                minLength={isEdit ? 0 : 6}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>
        </Card>

        <Card title={t('adminUserSectionAccess')}>
          <Field label={t('adminUserFieldRole')}>
            <div className="flex flex-wrap gap-2">
              {['CUSTOMER', 'ADMIN'].map((r) => {
                const active = form.role === r
                const disabled = roleLockedToAdmin && r === 'CUSTOMER'
                return (
                  <button
                    key={r}
                    type="button"
                    disabled={disabled}
                    onClick={() => set('role', r)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {r === 'ADMIN' ? t('adminUserRoleAdmin') : t('adminUserRoleCustomer')}
                  </button>
                )
              })}
            </div>
            {roleLockedToAdmin && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                {t('adminUserSelfDemoteHint')}
              </p>
            )}
          </Field>

          <Toggle
            checked={form.isActive}
            onChange={(v) => set('isActive', v)}
            disabled={activeLocked && form.isActive}
            label={t('adminUserFieldActive')}
            hint={
              activeLocked && form.isActive
                ? t('adminUserSelfDeactivateHint')
                : t('adminUserFieldActiveHint')
            }
          />

          <Toggle
            checked={form.emailVerified}
            onChange={(v) => set('emailVerified', v)}
            label={t('adminUserFieldEmailVerified')}
            hint={t('adminUserFieldEmailVerifiedHint')}
          />
        </Card>

        <div className="flex justify-end gap-2 sticky bottom-0 bg-gray-50 dark:bg-gray-950 py-3 -mx-4 sm:-mx-6 px-4 sm:px-6 border-t border-gray-200 dark:border-gray-800">
          <Link to={isEdit ? `/admin/users/${id}` : '/admin/users'}>
            <Button type="button" variant="ghost">
              {t('cancel')}
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            {saving ? t('saving') : isEdit ? t('adminProductSave') : t('adminUserCreate')}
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

function Toggle({ checked, onChange, disabled, label, hint }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex w-11 h-6 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'
        } ${disabled ? 'opacity-50' : ''}`}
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
