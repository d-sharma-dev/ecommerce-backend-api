import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Auth pages
import Login    from './pages/Login'
import Register from './pages/Register'

// Store pages
import StoreLayout   from './components/StoreLayout'
import Home          from './pages/store/Home'
import Shop          from './pages/store/Shop'
import ProductDetail from './pages/store/ProductDetail'
import Cart          from './pages/store/Cart'
import Checkout      from './pages/store/Checkout'
import MyOrders      from './pages/store/MyOrders'
import NotFound from './pages/NotFound'

// Admin pages
import AdminLayout  from './components/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts  from './pages/admin/Products'
import AdminOrders    from './pages/admin/Orders'
import AdminPayments  from './pages/admin/Payments'

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function ShopperRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Storefront */}
      <Route path="/" element={<StoreLayout />}>
        <Route index              element={<Home />} />
        <Route path="shop"        element={<Shop />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="cart"        element={<Cart />} />
        <Route path="*"           element={<NotFound />} />
        <Route path="checkout"    element={<ShopperRoute><Checkout /></ShopperRoute>} />
        <Route path="my-orders"   element={<ShopperRoute><MyOrders /></ShopperRoute>} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index            element={<AdminDashboard />} />
        <Route path="products"  element={<AdminProducts />} />
        <Route path="orders"    element={<AdminOrders />} />
        <Route path="payments"  element={<AdminPayments />} />
      </Route>
    </Routes>
  )
}