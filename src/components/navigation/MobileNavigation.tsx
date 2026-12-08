import { BookOpen, Dumbbell, House, UserRound } from 'lucide-react'

const items = [
  { label: 'Início', to: '/', icon: House },
  { label: 'Exercícios', to: '/#exercicios-titulo', icon: Dumbbell },
  { label: 'Material', to: '/#materiais', icon: BookOpen },
]

export function MobileNavigation() {
  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon }) => (
        <a className={`mobile-navigation__item${to === '/' ? ' is-active' : ''}`} key={label} href={to}>
          <Icon size={20} strokeWidth={2} />
          <span>{label}</span>
        </a>
      ))}
      <button className="mobile-navigation__item" type="button">
        <UserRound size={20} strokeWidth={1.8} />
        <span>Perfil</span>
      </button>
    </nav>
  )
}
