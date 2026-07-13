import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  LogOut,
  Heart,
  Trash2,
  AlertCircle,
  PartyPopper,
  Sparkles,
  X,
  Package,
  ChevronRight,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useLang } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'

export default function AccountPage() {
  const { user, isAuthenticated } = useAuth()
  const [justRegistered, setJustRegistered] = useState(false)

  return isAuthenticated && user ? (
    <ProfileView
      justRegistered={justRegistered}
      onDismissWelcome={() => setJustRegistered(false)}
    />
  ) : (
    <AuthForms onRegisterSuccess={() => setJustRegistered(true)} />
  )
}

function ProfileView({ justRegistered, onDismissWelcome }) {
  const { t } = useLang()
  const { user, logout } = useAuth()
  const { items: wishlist, removeItem, loading: wlLoading } = useWishlist()
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    if (!justRegistered) return
    const timer = setTimeout(onDismissWelcome, 8000)
    return () => clearTimeout(timer)
  }, [justRegistered, onDismissWelcome])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {justRegistered && (
          <div
            role="status"
            className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-5 md:p-6 mb-6 shadow-sm animate-fade-in-down"
          >
            <Sparkles
              size={80}
              className="absolute -top-4 -right-4 text-primary/10 rotate-12 pointer-events-none"
              aria-hidden
            />
            <Sparkles
              size={40}
              className="absolute bottom-2 right-16 text-primary/20 -rotate-12 pointer-events-none animate-pulse"
              aria-hidden
            />
            <button
              type="button"
              onClick={onDismissWelcome}
              aria-label={t('dismiss')}
              className="absolute top-3 right-3 p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white/60 dark:hover:bg-gray-900/40 transition-colors"
            >
              <X size={16} />
            </button>
            <div className="flex items-start gap-4 relative">
              <div className="shrink-0 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-md animate-bounce">
                <PartyPopper size={24} />
              </div>
              <div className="flex-1 min-w-0 pr-6">
                <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                  {t('registerSuccessTitle')} {user.firstName}
                </h2>
                <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 mt-1">
                  {t('registerSuccessMessage')}
                </p>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
                >
                  {t('startShopping')} →
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              {t('helloUser')} {user.firstName}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm md:text-base">
              {t('profileSubtitle')}
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} disabled={loggingOut}>
            <LogOut size={18} />
            {loggingOut ? t('loggingOut') : t('logout')}
          </Button>
        </div>

        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 md:p-8 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            {t('personalInfo')}
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <InfoRow label={t('firstName')} value={user.firstName} />
            <InfoRow label={t('lastName')} value={user.lastName} />
            <InfoRow label={t('email')} value={user.email} />
            <InfoRow label={t('phone')} value={user.phone || '—'} />
          </dl>
        </section>

        <Link
          to="/my-orders"
          className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 md:p-6 mb-8 hover:border-primary/40 transition-colors"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Package size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-900 dark:text-white">
              {t('myOrders')}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('myOrdersSubtitle')}
            </p>
          </div>
          <ChevronRight size={20} className="text-gray-400 shrink-0" />
        </Link>

        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Heart size={18} className="text-primary" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('myWishlist')}{' '}
              <span className="text-gray-400 font-normal">({wishlist.length})</span>
            </h2>
          </div>

          {wlLoading ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('loading')}…</p>
          ) : wishlist.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('wishlistEmpty')}</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {wishlist.map((item) => {
                const p = item.product
                if (!p) return null
                return (
                  <li key={item.id} className="flex items-center gap-4 py-3">
                    <Link to={`/product/${p.slug}`} className="shrink-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-16 h-16 rounded-lg object-cover bg-gray-100 dark:bg-gray-700"
                        loading="lazy"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${p.slug}`}
                        className="block font-medium text-sm text-gray-900 dark:text-white hover:text-primary line-clamp-1"
                      >
                        {p.name}
                      </Link>
                      <span className="text-primary font-semibold text-sm">
                        {p.price} FCFA
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors"
                      aria-label={t('remove')}
                    >
                      <Trash2 size={18} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </dt>
      <dd className="text-gray-900 dark:text-white font-medium mt-0.5 break-words">
        {value}
      </dd>
    </div>
  )
}

function AuthForms({ onRegisterSuccess }) {
  const { t } = useLang()
  const { login, register, loading } = useAuth()
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    remember: false,
  })

  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target
    setLoginData((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleRegisterChange = (e) => {
    const { name, value, type, checked } = e.target
    setRegisterData((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg(null)
    try {
      await login(loginData.email, loginData.password)
    } catch (err) {
      setErrorMsg(err.message || t('genericError'))
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg(null)
    if (registerData.password !== registerData.confirmPassword) {
      setErrorMsg(t('passwordsMismatch'))
      return
    }
    try {
      await register({
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        email: registerData.email,
        phone: registerData.phone,
        password: registerData.password,
      })
      onRegisterSuccess?.()
    } catch (err) {
      setErrorMsg(err.message || t('genericError'))
    }
  }

  const isLogin = mode === 'login'

  const switchMode = (next) => {
    setMode(next)
    setErrorMsg(null)
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-md md:max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
            {isLogin ? <LogIn size={28} /> : <UserPlus size={28} />}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {isLogin ? t('welcomeBack') : t('createAccount')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">
            {isLogin ? t('loginSubtitle') : t('registerSubtitle')}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 md:p-8">
          <div className="relative flex bg-gray-100 dark:bg-gray-900 rounded-full p-1 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-full transition-all duration-300 ${
                isLogin
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-300 hover:text-primary'
              }`}
            >
              {t('login')}
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-full transition-all duration-300 ${
                !isLogin
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-300 hover:text-primary'
              }`}
            >
              {t('register')}
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLogin ? (
            <form className="space-y-4" onSubmit={handleLoginSubmit}>
              <FieldWithIcon icon={Mail}>
                <Input
                  type="email"
                  name="email"
                  placeholder={t('emailPlaceholder')}
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="pl-11"
                  required
                />
              </FieldWithIcon>

              <FieldWithIcon icon={Lock}>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder={t('passwordPlaceholder')}
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="pl-11 pr-11"
                  required
                />
                <PasswordToggle show={showPassword} onToggle={() => setShowPassword((s) => !s)} />
              </FieldWithIcon>

              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300 select-none">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={loginData.remember}
                    onChange={handleLoginChange}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                  />
                  {t('rememberMe')}
                </label>
                <button
                  type="button"
                  className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                >
                  {t('forgotPassword')}
                </button>
              </div>

              <Button size="lg" className="w-full" disabled={loading}>
                <LogIn size={18} />
                {loading ? t('signingIn') : t('signIn')}
              </Button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                {t('noAccount')}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-primary hover:text-primary-dark transition-colors"
                >
                  {t('signUp')}
                </button>
              </p>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleRegisterSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldWithIcon icon={User}>
                  <Input
                    name="firstName"
                    placeholder={t('firstName')}
                    value={registerData.firstName}
                    onChange={handleRegisterChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
                <FieldWithIcon icon={User}>
                  <Input
                    name="lastName"
                    placeholder={t('lastName')}
                    value={registerData.lastName}
                    onChange={handleRegisterChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
              </div>

              <FieldWithIcon icon={Mail}>
                <Input
                  // type="email" 
                  type="text"
                  name="email"
                  placeholder={t('emailPlaceholder')}
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  className="pl-11"
                  required
                />
              </FieldWithIcon>

              <FieldWithIcon icon={Phone}>
                <Input
                  type="tel"
                  name="phone"
                  placeholder={t('phonePlaceholder')}
                  value={registerData.phone}
                  onChange={handleRegisterChange}
                  className="pl-11"
                  required
                />
              </FieldWithIcon>

              <FieldWithIcon icon={Lock}>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder={t('passwordPlaceholder')}
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  className="pl-11 pr-11"
                  required
                  minLength={6}
                />
                <PasswordToggle show={showPassword} onToggle={() => setShowPassword((s) => !s)} />
              </FieldWithIcon>

              <FieldWithIcon icon={Lock}>
                <Input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder={t('confirmPasswordPlaceholder')}
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange}
                  className="pl-11 pr-11"
                  required
                  minLength={6}
                />
                <PasswordToggle show={showConfirm} onToggle={() => setShowConfirm((s) => !s)} />
              </FieldWithIcon>

              <label className="flex items-start gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300 select-none">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={registerData.acceptTerms}
                  onChange={handleRegisterChange}
                  className="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                  required
                />
                <span>
                  {t('acceptTermsStart')}{' '}
                  <Link to="/terms" className="text-primary hover:text-primary-dark font-medium">
                    {t('termsOfService')}
                  </Link>{' '}
                  {t('and')}{' '}
                  <Link to="/privacy" className="text-primary hover:text-primary-dark font-medium">
                    {t('privacyPolicy')}
                  </Link>
                </span>
              </label>

              <Button size="lg" className="w-full" disabled={loading}>
                <UserPlus size={18} />
                {loading ? t('creatingAccount') : t('createMyAccount')}
              </Button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                {t('alreadyHaveAccount')}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-primary hover:text-primary-dark transition-colors"
                >
                  {t('signIn')}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function FieldWithIcon({ icon: Icon, children }) {
  return (
    <div className="relative">
      <Icon
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
      />
      {children}
    </div>
  )
}

function PasswordToggle({ show, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary dark:text-gray-500 transition-colors"
      tabIndex={-1}
    >
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  )
}
