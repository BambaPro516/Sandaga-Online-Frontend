import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Lock, User, Phone, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useLang } from '../context/LanguageContext'

export default function AccountPage() {
  const { t } = useLang()
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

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

  const handleLoginSubmit = (e) => {
    e.preventDefault()
  }

  const handleRegisterSubmit = (e) => {
    e.preventDefault()
    if (registerData.password !== registerData.confirmPassword) return
  }

  const isLogin = mode === 'login'

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-md md:max-w-xl mx-auto">
        {/* Header */}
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

        {/* Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 md:p-8">
          {/* Toggle */}
          <div className="relative flex bg-gray-100 dark:bg-gray-900 rounded-full p-1 mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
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
              onClick={() => setMode('register')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-full transition-all duration-300 ${
                !isLogin
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-300 hover:text-primary'
              }`}
            >
              {t('register')}
            </button>
          </div>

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

              <Button size="lg" className="w-full">
                <LogIn size={18} />
                {t('signIn')}
              </Button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                {t('noAccount')}{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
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
                  type="email"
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
                  minLength={8}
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
                  minLength={8}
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

              <Button size="lg" className="w-full">
                <UserPlus size={18} />
                {t('createMyAccount')}
              </Button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                {t('alreadyHaveAccount')}{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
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
