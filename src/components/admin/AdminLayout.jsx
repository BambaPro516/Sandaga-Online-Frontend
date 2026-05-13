import { useState } from 'react'
import { Outlet, Link } from 'react-router-dom'
import { Menu, Sun, Moon, Languages, ArrowLeft, LogOut } from 'lucide-react'
import AdminSidebar from './AdminSidebar'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const { lang, toggleLang, t } = useLang()
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label={t('openMenu')}
          >
            <Menu size={20} />
          </button>

          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
          >
            <ArrowLeft size={16} />
            {t('backToStore')}
          </Link>

          <div className="flex-1" />

          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-sm font-medium"
            aria-label={t('language')}
            title={t('language')}
          >
            <Languages size={18} />
            <span className="uppercase text-xs font-bold">{lang}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            aria-label={t('toggleTheme')}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user && (
            <div className="hidden sm:flex items-center gap-2 pl-3 ml-1 border-l border-gray-200 dark:border-gray-700">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                {(user.firstName?.[0] || user.email?.[0] || 'A').toUpperCase()}
              </div>
              <div className="text-xs leading-tight">
                <div className="font-semibold text-gray-900 dark:text-white truncate max-w-[140px]">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-gray-500 truncate max-w-[140px]">{user.email}</div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300"
            title={t('logout')}
            aria-label={t('logout')}
          >
            <LogOut size={18} />
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
