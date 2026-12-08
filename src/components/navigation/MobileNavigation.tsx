import { NavLink, Link } from 'react-router-dom'
import { BookOpen, Dumbbell, House, UserRound } from 'lucide-react'

const items = [
  { label: 'Início', to: '/', icon: House },
  { label: 'Exercícios', to: '/exercicios', icon: Dumbbell },
  { label: 'Material', to: '/#materiais', icon: BookOpen },
]

export function MobileNavigation() {
  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon }) => (
        <NavLink
          className={({ isActive }) => `mobile-navigation__item${isActive && to !== '/#materiais' ? ' is-active' : ''}`}
          key={label}
          to={to}
          end={to === '/'}
        >
          <Icon size={20} strokeWidth={2} />
          <span>{label}</span>
        </NavLink>
      ))}
      <Link className="mobile-navigation__item" to="/perfil">
        <UserRound size={20} strokeWidth={1.8} />
        <span>Perfil</span>
      </Link>
    </nav>
  )
}
