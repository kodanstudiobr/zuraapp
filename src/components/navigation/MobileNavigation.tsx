import { BookOpen, Dumbbell, FileText, House, UserRound } from 'lucide-react'

const items = [
  { label: 'Início', icon: House, active: true },
  { label: 'Exercícios', icon: Dumbbell, active: false },
  { label: 'Material', icon: BookOpen, active: false },
  { label: 'Perfil', icon: UserRound, active: false },
]

export function MobileNavigation() {
  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, icon: Icon, active }) => (
        <button
          className={`mobile-navigation__item${active ? ' is-active' : ''}`}
          key={label}
          type="button"
          aria-current={active ? 'page' : undefined}
        >
          <Icon size={20} strokeWidth={active ? 2.3 : 1.8} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}