import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Menu, X, Leaf, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import './Navbar.css'

export default function Navbar() {
  const { user, logout, isLoggedIn, isAdmin } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <Leaf size={22} />
          <span className="logo-text">FreshMart</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Shop</Link>
          {isLoggedIn && (
            <Link to="/orders" className={location.pathname.startsWith('/orders') ? 'active' : ''}>Orders</Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`admin-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
              <Shield size={14} />
              Admin
            </Link>
          )}
        </div>

        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              <Link to="/cart" className="cart-btn">
                <ShoppingCart size={20} />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              <div className="user-menu">
                <button className="user-btn">
                  <User size={18} />
                  <span>{user?.name || user?.email?.split('@')[0]}</span>
                </button>
                <div className="user-dropdown">
                  <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
                  <button onClick={handleLogout}><LogOut size={14} /> Logout</button>
                </div>
              </div>
            </>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </div>
          )}

          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/" onClick={() => setMenuOpen(false)}>Shop</Link>
          {isLoggedIn && <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart ({cartCount})</Link>}
          {isLoggedIn && <Link to="/orders" onClick={() => setMenuOpen(false)}>Orders</Link>}
          {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link>}
          {isLoggedIn
            ? <button onClick={handleLogout}>Logout</button>
            : <>
                <Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}>Sign up</Link>
              </>
          }
        </div>
      )}
    </nav>
  )
}
