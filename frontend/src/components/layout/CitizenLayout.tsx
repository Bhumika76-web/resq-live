import { useState } from 'react'

import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom'

import {
  LayoutGrid,
  CirclePlus,
  ClipboardList,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

import '../../styles/citizen.css'

const navigation = [
  {
    label: 'Overview',
    path: '/citizen/dashboard',
    icon: LayoutGrid,
  },
  {
    label: 'Report incident',
    path: '/citizen/report',
    icon: CirclePlus,
  },
  {
    label: 'My incidents',
    path: '/citizen/incidents',
    icon: ClipboardList,
  },
  {
    label: 'Safety guidance',
    path: '/citizen/safety',
    icon: ShieldCheck,
  },
]

export default function CitizenLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)

  const initials = user?.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('') || 'C'

  const currentPage =
    navigation.find(
      (item) => item.path === location.pathname,
    )?.label || 'Workspace'

  return (
    <div className="citizen-shell">
      {menuOpen && (
        <button
          type="button"
          className="citizen-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        id="citizen-navigation"
        className={
          'citizen-sidebar' +
          (menuOpen ? ' is-open' : '')
        }
      >
        <div className="citizen-sidebar-top">
          <Link
            to="/"
            className="citizen-brand"
            onClick={() => setMenuOpen(false)}
          >
            resq<span>.</span>
            <small>LIVE</small>
          </Link>

          <span className="citizen-workspace-label">
            CITIZEN WORKSPACE
          </span>
        </div>

        <nav
          className="citizen-nav"
          aria-label="Citizen navigation"
        >
          <span className="citizen-nav-label">
            WORKSPACE
          </span>

          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  'citizen-nav-link' +
                  (isActive ? ' is-active' : '')
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="citizen-sidebar-bottom">
          <div className="citizen-account">
            <div
              className="citizen-avatar"
              aria-hidden="true"
            >
              {initials}
            </div>

            <div className="citizen-account-info">
              <strong>{user?.fullName}</strong>
              <small>CITIZEN ACCOUNT</small>
            </div>
          </div>

          <button
            type="button"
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
              type="button"
              className="citizen-menu-toggle"
              aria-label={
                menuOpen
                  ? 'Close navigation'
                  : 'Open navigation'
              }
              aria-expanded={menuOpen}
              aria-controls="citizen-navigation"
              onClick={() => {
                setMenuOpen((previous) => !previous)
              }}
            >
              {menuOpen
                ? <X size={22} />
                : <Menu size={22} />}
            </button>

            <span className="citizen-breadcrumb">
              WORKSPACE / {currentPage.toUpperCase()}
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
          <span>RESQ LIVE / PORTFOLIO DEMONSTRATION</span>
          <span>For real emergencies, call 112.</span>
        </footer>
      </div>
    </div>
  )
}
