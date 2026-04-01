import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import './StoreLayout.css'

export default function StoreLayout() {
  const { user, logout } = useAuth()
  const { cartCount }    = useCart()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="store-shell">
      <header className="store-header">
        <div className="store-header-inner">
          <Link to="/" className="store-logo">
            <span className="store-logo-x">x</span>MART
          </Link>

          <nav className="store-nav">
            <Link to="/">Home</Link>
            <Link to="/shop">Shop</Link>
          </nav>

          <div className="store-header-right">
            <Link to="/cart" className="cart-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="store-user-menu">
                <span className="store-user-name">{user.name.split(' ')[0]}</span>
                {user.role === 'admin' && (
                  <Link to="/admin" className="admin-link">Admin</Link>
                )}
                <Link to="/my-orders" className="btn-ghost btn-sm">My Orders</Link>
                <button className="btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <div className="store-auth-btns">
                <Link to="/login"    className="btn-ghost btn-sm">Login</Link>
                <Link to="/register" className="btn-amber btn-sm">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="store-main">
        <Outlet />
      </main>

      <footer className="store-footer">
        <div className="store-footer-inner">
          <div className="footer-brand">
            <span className="store-logo-x">x</span>MART
            <p>Quality products, delivered fast.</p>
          </div>
          <div className="footer-links">
            <Link to="/shop">Shop</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/my-orders">My Orders</Link>
          </div>
        </div>
        <div className="footer-bottom">© 2026 ecsMART. All rights reserved.</div>
      </footer>
    </div>
  )
}