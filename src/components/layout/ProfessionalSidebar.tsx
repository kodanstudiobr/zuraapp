import { NavLink } from 'react-router-dom'
import { Dumbbell, BookOpen, FileText, House, Users, UserRound, PanelLeftClose, PanelLeftOpen } from 'lucide-react'

type ProfessionalSidebarProps = {
  collapsed: boolean
  onToggle: () => void
}

const navigationItems = [
  { label: 'Visão geral', to: '/profissional', icon: House, end: true },
  { label: 'Usuários', to: '/profissional/pacientes', icon: Users },
  { label: 'Exercícios', to: '/profissional/exercicios', icon: Dumbbell },
  { label: 'Materiais de Apoio', to: '/profissional/materiais', icon: BookOpen },
  { label: 'Documentos', to: '/profissional/documentos', icon: FileText },
  { label: 'Meu perfil', to: '/profissional/perfil', icon: UserRound },
]

export function ProfessionalSidebar({ collapsed, onToggle }: ProfessionalSidebarProps) {
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose

  return (
    <aside className={'pro-sidebar' + (collapsed ? ' is-collapsed' : '')} aria-label="Menu profissional">
      <div className="pro-sidebar__top">
        <NavLink className="pro-sidebar__brand" to="/profissional" aria-label="Zura — painel profissional">
          <img src="/images/logo-zura.png" alt="Zura" />
        </NavLink>
        <button
          className="pro-sidebar__toggle"
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          <ToggleIcon size={18} strokeWidth={1.8} />
        </button>
      </div>

      <div className="pro-sidebar__section-label">MENU PRINCIPAL</div>
      <nav className="pro-sidebar__navigation" aria-label="Navegação profissional">
        {navigationItems.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            className={({ isActive }) => 'pro-sidebar__link' + (isActive ? ' is-active' : '')}
            to={to}
            key={to}
            end={end}
            title={collapsed ? label : undefined}
            aria-label={collapsed ? label : undefined}
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
