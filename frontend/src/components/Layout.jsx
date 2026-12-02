import { Link, Outlet } from 'react-router'

// Page frame shared by every route: header, navigation, main area, footer.
export default function Layout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to main content</a>

      <header className="site-header">
        <Link to="/" className="brand">
          <img src="/logo.svg" alt="stoX logo" width="36" height="36" />
          <span>stoX</span>
        </Link>
        <nav aria-label="Main">
          <Link to="/">Dashboard</Link>
          <Link to="/add">Add purchase</Link>
          <Link to="/about">About</Link>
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
