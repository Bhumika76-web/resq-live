
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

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
          <a
            href="#access"
            className="nav-portal"
            onClick={() => setMenuOpen(false)}
          >
            Explore portals <ArrowUpRight size={16} />
          </a>
        </nav>

        <button
          className="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
