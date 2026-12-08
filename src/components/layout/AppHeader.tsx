import { NavLink, Link } from 'react-router-dom'
import { Bell, BookOpen, Dumbbell, UserRound } from 'lucide-react'

const links = [
  { label: 'Início', to: '/' },
  { label: 'Exercícios', to: '/exercicios' },
  { label: 'Material auxiliar', to: '/#materiais' },
]

export function AppHeader() {
  return (
    <header className="app-header">
      <Link className="brand" to="/" aria-label="Zura - início">
        <span className="brand-mark">z</span>
        <span className="brand-name">zura</span>
      </Link>

      <nav className="desktop-navigation" aria-label="Navegação principal">
        {links.map(({ label, to }) => (
          <NavLink
            className={({ isActive }) => `desktop-navigation__link${isActive && to !== '/#materiais' ? ' is-active' : ''}`}
            to={to}
            key={label}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="header-actions">
        <button className="icon-button" type="button" aria-label="Notificações">
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>
        <button className="profile-button" type="button" aria-label="Meu perfil">
          <UserRound size={19} />
        </button>
      </div>
    </header>
  )
}
