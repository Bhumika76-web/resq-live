import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { getRoleDashboard } from '../../utils/roleRoutes'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAuthenticated } = useAuth()

  const portalPath =
    isAuthenticated && user
      ? getRoleDashboard(user.role)
      : '/login'

  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#" className="brand" aria-label="ResQ Live home">
          resq<span>.</span>
          <small>LIVE</small>
        </a>

        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`site-nav ${menuOpen ? 'is-open' : ''}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setMenuOpen(false)
            }
          }}
        >
          <a href="#live-map" onClick={() => setMenuOpen(false)}>
            Response map
          </a>

          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>

          <Link
            to={portalPath}
            className="nav-portal"
            onClick={() => setMenuOpen(false)}
          >
            {isAuthenticated ? 'My workspace' : 'Access portal'}
            <ArrowUpRight size={16} />
          </Link>
        </nav>

        <button
          type="button"
          className="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
