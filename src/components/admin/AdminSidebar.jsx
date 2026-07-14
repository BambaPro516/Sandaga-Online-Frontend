import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Tag,
  FolderTree,
  Store,
  Truck,
  Image as ImageIcon,
  BadgePercent,
  X,
  Settings
} from 'lucide-react'
import { useLang } from '../../context/LanguageContext'

export default function AdminSidebar({ open = false, onClose }) {
  const { t } = useLang()

  const navItems = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: t('adminNavDashboard') },
    { to: '/admin/orders', icon: ShoppingBag, label: t('adminNavOrders') },
    { to: '/admin/products', icon: Package, label: t('adminNavProducts') },
    { to: '/admin/suppliers', icon: Truck, label: t('adminNavSuppliers') },
    { to: '/admin/users', icon: Users, label: t('adminNavUsers') },
    { to: '/admin/brands', icon: Tag, label: t('adminNavBrands') },
    { to: '/admin/categories', icon: FolderTree, label: t('adminNavCategories') },
    { to: '/admin/pickup-points', icon: Store, label: t('adminNavPickupPoints') },
    { to: '/admin/deals', icon: BadgePercent, label: t('adminNavDeals') },
    { to: '/admin/banners', icon: ImageIcon, label: t('adminNavBanners') },
    { to: '/admin/settings', icon: Settings, label: t('settings') },
  ]

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-navy dark:text-white">
              {t('adminPanel')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label={t('dismiss')}
          >
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {navItems.map(({ to, end, icon: Icon, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  )
}
