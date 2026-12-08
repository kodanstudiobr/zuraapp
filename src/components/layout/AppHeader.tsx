import { Bell, House, BookOpen, Dumbbell, UserRound } from 'lucide-react'

const links = [
  { label: 'Início', href: '#inicio', icon: House },
  { label: 'Exercícios', href: '#exercicios', icon: Dumbbell },
  { label: 'Material auxiliar', href: '#materiais', icon: BookOpen },
]

export function AppHeader() {
  return (
    <header className="app-header">
      <a className="brand" href="#inicio" aria-label="Zura - início">
        <span className="brand-mark">z</span>
        <span className="brand-name">zura</span>
      </a>

      <nav className="desktop-navigation" aria-label="Navegação principal">
        {links.map(({ label, href }) => (
          <a className="desktop-navigation__link" href={href} key={label}>
            {label}
          </a>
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