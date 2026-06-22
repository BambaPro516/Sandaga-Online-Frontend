import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ShoppingCart, User, Heart, Sun, Moon, Menu, X, ChevronDown, Languages, ShieldCheck } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useCart } from '../../context/CartContext'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import MobileMenu from './MobileMenu'

export default function Header() {
  const { isDark, toggleTheme } = useTheme()
  const { totalItems } = useCart()
  const { lang, toggleLang, t } = useLang()
  const { isAuthenticated, user, isAdmin } = useAuth()
  const { count: wishlistCount } = useWishlist()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { name: t('home'), path: '/' },
    {
      name: t('shop'), path: '/shop',
      submenu: [
        { name: t('allProducts'), path: '/shop' },
        { name: t('smartphones'), path: '/shop?category=smartphones' },
        { name: t('laptops'), path: '/shop?category=laptops' },
        { name: t('headphones'), path: '/shop?category=headphones' },
        { name: t('cameras'), path: '/shop?category=cameras' },
        { name: t('gaming'), path: '/shop?category=gaming' },
      ],
    },
    { name: t('deals'), path: '/deals' },
    { name: t('contact'), path: '/contact' },
  ]

  return (
    <>
      {/* Top bar */}
      <div className="bg-navy text-white text-xs py-2 hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <span>{t('topBarText')}</span>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-secondary transition-colors">{t('helpCenter')}</Link>
            <span>|</span>
            <span>{t('trackOrder')}</span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-24 lg:h-28 gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label={t('openMenu')}
            >
              <Menu size={24} />
            </button>

            {/* Logo */}
            <Link to="/" className="flex flex-col items-center justify-center shrink-0 group" aria-label="Sandaga Online">
              <span className="inline-flex items-center justify-center rounded-xl bg-white p-2 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 transition-transform duration-200 group-hover:scale-105">
                <img
                  src="/logo sandaga icon.svg"
                  alt="Sandaga Online"
                  className="h-12 lg:h-16 w-auto object-contain"
                />
              </span>
              <span className="mt-1.5 text-sm lg:text-base font-extrabold tracking-wide text-[#ba841b] whitespace-nowrap underline underline-offset-2 decoration-2">
                Sandaga Online
              </span>
            </Link>

            {/* Search bar - desktop */}
            <div className="hidden md:flex flex-1 max-w-xl">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-12 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <button className="absolute right-1 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary-dark text-white p-2 rounded-full transition-colors">
                  <Search size={16} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors"
                  title={t('adminPanel')}
                >
                  <ShieldCheck size={14} />
                  {t('adminPanel')}
                </Link>
              )}
              {/* Language toggle */}
              <button
                onClick={toggleLang}
                className="flex items-center gap-1 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-sm font-medium"
                aria-label={t('language')}
                title={t('language')}
              >
                <Languages size={18} />
                <span className="uppercase text-xs font-bold">{lang}</span>
              </button> 
              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                aria-label={t('toggleTheme')}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button> 
              <Link
                to="/account"
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors hidden sm:block"
                title={t('wishlist')}
              >
                <Heart size={20} />
                {isAuthenticated && wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                to="/account"
                className="flex items-center gap-1.5 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors hidden sm:flex"
                title={isAuthenticated ? user?.firstName : t('signIn')}
              >
                <User size={20} />
                {isAuthenticated && user?.firstName && (
                  <span className="text-sm font-medium max-w-[100px] truncate hidden md:inline">
                    {user.firstName}
                  </span>
                )}
              </Link>
              <Link
                to="/cart"
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              >
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-accent text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:block bg-navy dark:bg-gray-800 text-white">
          <div className="container mx-auto px-4">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.name} className="relative group">
                  <Link
                    to={link.path}
                    className="flex items-center gap-1 px-4 py-3 text-sm font-medium hover:bg-navy-light dark:hover:bg-gray-700 transition-colors"
                  >
                    {link.name}
                    {link.submenu && <ChevronDown size={14} />}
                  </Link>
                  {link.submenu && (
                    <div className="absolute top-full left-0 w-56 bg-white dark:bg-gray-800 shadow-xl rounded-b-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      {link.submenu.map((sub) => (
                        <Link
                          key={sub.name}
                          to={sub.path}
                          className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Mobile search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navLinks={navLinks}
      />
    </>
  )
}
