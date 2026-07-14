import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import RequireAuth from './components/auth/RequireAuth'
import RequireAdmin from './components/admin/RequireAdmin'
import AdminLayout from './components/admin/AdminLayout'
import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import ContactPage from './pages/ContactPage'
import AccountPage from './pages/AccountPage'
import NotFoundPage from './pages/NotFoundPage'
import DashboardPage from './pages/admin/DashboardPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminProductFormPage from './pages/admin/AdminProductFormPage'
import AdminProductDetailPage from './pages/admin/AdminProductDetailPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage'
import AdminUserFormPage from './pages/admin/AdminUserFormPage'
import AdminBrandsPage from './pages/admin/AdminBrandsPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminPickupPointsPage from './pages/admin/AdminPickupPointsPage'
import AdminBannersPage from './pages/admin/AdminBannersPage'
import AdminDealsPage from './pages/admin/AdminDealsPage'
import AdminDealDetailPage from './pages/admin/AdminDealDetailPage'
import AdminSuppliersPage from './pages/admin/AdminSuppliersPage'
import AdminSupplierDetailPage from './pages/admin/AdminSupplierDetailPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/deals" element={<ShopPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route
          path="/my-orders"
          element={
            <RequireAuth>
              <OrdersPage />
            </RequireAuth>
          }
        />
        <Route
          path="/my-orders/:id"
          element={
            <RequireAuth>
              <OrderDetailPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/new" element={<AdminProductFormPage />} />
        <Route path="products/:id" element={<AdminProductDetailPage />} />
        <Route path="products/:id/edit" element={<AdminProductFormPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/new" element={<AdminUserFormPage />} />
        <Route path="users/:id" element={<AdminUserDetailPage />} />
        <Route path="users/:id/edit" element={<AdminUserFormPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="pickup-points" element={<AdminPickupPointsPage />} />
        <Route path="banners" element={<AdminBannersPage />} />
        <Route path="deals" element={<AdminDealsPage />} />
        <Route path="deals/:id" element={<AdminDealDetailPage />} />
        <Route path="suppliers" element={<AdminSuppliersPage />} />
        <Route path="suppliers/:id" element={<AdminSupplierDetailPage />} />
        <Route path='settings' element={<AdminSettingsPage/>} />
      </Route>
    </Routes>
  )
}
