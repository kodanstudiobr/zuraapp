import { BookOpen, Dumbbell, House, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const items = [
  { label: 'Início', to: '/', icon: House, isCurrent: (pathname: string, hash: string) => pathname === '/' && !hash },
  { label: 'Exercícios', to: '/#exercicios-titulo', icon: Dumbbell, isCurrent: (pathname: string, hash: string) => pathname.startsWith('/exercicios') || hash === '#exercicios-titulo' },
  { label: 'Material', to: '/#materiais', icon: BookOpen, isCurrent: (_pathname: string, hash: string) => hash === '#materiais' },
]

export function MobileNavigation() {
  const location = useLocation()

  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon, isCurrent }) => {
        const active = isCurrent(location.pathname, location.hash)
        return (
          <Link
            className={`mobile-navigation__item${active ? ' is-active' : ''}`}
            key={label}
            to={to}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={21} strokeWidth={2} />
            <span>{label}</span>
          </Link>
        )
      })}
      <button className="mobile-navigation__item" type="button" aria-label="Perfil">
        <UserRound size={21} strokeWidth={1.9} />
        <span>Perfil</span>
      </button>
    </nav>
  )
}
