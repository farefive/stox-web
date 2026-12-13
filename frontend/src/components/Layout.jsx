import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router'
import { recordVisit } from '../api.js'
import { useAuth } from '../contexts/AuthContext.jsx'
import ThemeToggle from './ThemeToggle.jsx'

// Page frame shared by every route: header, navigation, main area, footer.
export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [visitCount, setVisitCount] = useState('…')

  useEffect(() => {
    let active = true
    recordVisit().then(total => {
      if (active) setVisitCount(total.toLocaleString())
    }).catch(() => {
      if (active) setVisitCount('Unavailable')
    })
    return () => { active = false }
  }, [])

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch {
      console.error('Failed to log out')
    }
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to main content</a>

      <header className="site-header">
        <div className="header-brand">
          <Link to="/" className="brand">
            <img src="/logo.png" alt="" width="36" height="36" />
            <span>stoX</span>
          </Link>
          <span className="visit-count" role="status">
            Total visits <strong>{visitCount}</strong>
          </span>
        </div>
        <nav aria-label="Main">
          {user && <Link to="/">Dashboard</Link>}
          {user && <Link to="/add">Add purchase</Link>}
          <Link to="/about">About</Link>
          <ThemeToggle />
          {user ? (
            <button type="button" className="secondary" onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <Link to="/login">Log in</Link>
          )}
        </nav>
      </header>

      <main id="main" className="container">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>stoX web &middot; CPIT-405 final project</p>
      </footer>
    </div>
  )
}
