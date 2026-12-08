import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, ChevronDown, UserRound } from 'lucide-react'

const links = [
  { label: 'Início', to: '/' },
  { label: 'Exercícios', to: '/#exercicios-titulo' },
  { label: 'Material auxiliar', to: '/#materiais' },
]

export function AppHeader() {
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="app-header-shell">
      <header className="app-header">
        <Link className="brand" to="/" aria-label="Zura - início">
          <span className="brand-mark">z</span>
          <span className="brand-name">zura</span>
        </Link>

        <nav className="desktop-navigation" aria-label="Navegação principal">
          {links.map(({ label, to }) => (
            <a className="desktop-navigation__link" href={to} key={label}>{label}</a>
          ))}
        </nav>

        <div className="header-actions">
          <button className="icon-button" type="button" aria-label="Notificações">
            <Bell size={19} />
            <span className="notification-indicator" />
          </button>
          <div className="profile-menu">
            <button
              className="profile-button"
              type="button"
              aria-label="Abrir menu do perfil"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              onClick={() => setProfileOpen((open) => !open)}
            >
              <UserRound className="profile-button__user" size={18} />
              <span className="profile-name">Marina</span>
              <ChevronDown className={profileOpen ? 'profile-button__chevron is-open' : 'profile-button__chevron'} size={14} />
            </button>
            {profileOpen && (
              <div className="profile-dropdown" role="menu">
                <button type="button" role="menuitem" onClick={() => setProfileOpen(false)}>Meus dados</button>
                <span className="profile-dropdown__divider" />
                <button type="button" role="menuitem" className="profile-dropdown__logout" onClick={() => setProfileOpen(false)}>Sair</button>
              </div>
            )}
          </div>
        </div>
      </header>
      {location.pathname === '/' && (
        <div className="mobile-greeting" aria-label="Saudação">
          <div className="mobile-greeting__copy">
            <h2>Olá, Marina! <span aria-hidden="true">👋</span></h2>
            <p>Que bom ter você por aqui.</p>
          </div>
        </div>
      )}
    </div>
  )
}
