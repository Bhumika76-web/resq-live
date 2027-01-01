import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import '../../styles/citizen.css'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="citizen-shell">
      {menuOpen && (
        <button
          className="citizen-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        id="admin-navigation"
        className={
          'citizen-sidebar' +
          (menuOpen ? ' is-open' : '')
        }
      >
        <div className="citizen-sidebar-top">
          <Link to="/" className="citizen-brand">
            resq<span>.</span>
            <small>LIVE</small>
          </Link>

          <span className="citizen-workspace-label">
            ADMIN COMMAND CENTER
          </span>
        </div>

        <nav className="citizen-nav"
          aria-label="Admin navigation">
          <span className="citizen-nav-label">
            OPERATIONS
          </span>

          <NavLink
            to="/admin/dashboard"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              'citizen-nav-link' +
              (isActive ? ' is-active' : '')
            }
          >
            <LayoutDashboard size={19} />
            Command center
          </NavLink>
        <NavLink to="/admin/resources" onClick={() => setMenuOpen(false)} className={({isActive}) => "citizen-nav-link" + (isActive ? " is-active" : "")}>Resource inventory</NavLink>
          <NavLink to="/admin/responder-access" onClick={() => setMenuOpen(false)} className="citizen-nav-link">Responder applications</NavLink>
        </nav>

        <div className="citizen-sidebar-bottom">
          <div className="citizen-account">
            <div className="citizen-avatar">A</div>

            <div className="citizen-account-info">
              <strong>{user?.fullName}</strong>
              <small>ADMINISTRATOR</small>
            </div>
          </div>

          <button
            className="citizen-logout"
            onClick={logout}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="citizen-main">
        <header className="citizen-topbar">
          <div className="citizen-topbar-left">
            <button
              className="citizen-menu-toggle"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              aria-controls="admin-navigation"
              onClick={() => setMenuOpen(v => !v)}
            >
              {menuOpen
                ? <X size={22} />
                : <Menu size={22} />}
            </button>

            <span className="citizen-breadcrumb">
              OPERATIONS / COMMAND CENTER
            </span>
          </div>

          <span className="citizen-demo-label">
            <span />
            DEMO MODE
          </span>
        </header>

        <main className="citizen-content">
          <Outlet />
        </main>

        <footer className="citizen-footer">
          <span>RESQ LIVE / OPERATIONS CONSOLE</span>
          <span>Simulated emergency coordination.</span>
        </footer>
      </div>
    </div>
  )
}
