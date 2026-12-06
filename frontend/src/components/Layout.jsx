import { Link, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../contexts/AuthContext.jsx'
import ThemeToggle from './ThemeToggle.jsx'

// Page frame shared by every route: header, navigation, main area, footer.
export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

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
        <Link to="/" className="brand">
          <img src="/logo.png" alt="stoX logo" width="36" height="36" />
          <span>stoX</span>
        </Link>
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
