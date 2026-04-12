import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X, ChevronDown, ChevronUp, Languages } from 'lucide-react'
import { useLang } from '../../context/LanguageContext'

export default function MobileMenu({ isOpen, onClose, navLinks }) {
  const [openSubmenu, setOpenSubmenu] = useState(null)
  const { lang, toggleLang, t } = useLang()

  const toggleSubmenu = (name) => {
    setOpenSubmenu(prev => (prev === name ? null : name))
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white dark:bg-gray-900 z-50 transform transition-transform duration-300 lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <span className="text-lg font-bold text-navy dark:text-white">{t('menu')}</span>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4">
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.name}>
                {link.submenu ? (
                  <>
                    <button
                      onClick={() => toggleSubmenu(link.name)}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      {link.name}
                      {openSubmenu === link.name ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {openSubmenu === link.name && (
                      <ul className="ml-4 mt-1 space-y-1">
                        {link.submenu.map((sub) => (
                          <li key={sub.name}>
                            <Link
                              to={sub.path}
                              onClick={onClose}
                              className="block px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link
                    to={link.path}
                    onClick={onClose}
                    className="block px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    {link.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          {/* Language toggle in mobile menu */}
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={toggleLang}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Languages size={18} />
              <span>{t('language')}: <strong className="uppercase">{lang === 'fr' ? 'Français' : 'English'}</strong></span>
            </button>
          </div>
        </nav>
      </div>
    </>
  )
}
