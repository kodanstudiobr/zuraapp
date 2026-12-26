import { NavLink } from 'react-router-dom'
import { Activity, BookOpen, FileText, House, Users, UserRound } from 'lucide-react'

const navigationItems = [
  { label: 'Visão geral', to: '/profissional', icon: House, end: true },
  { label: 'Usuários', to: '/profissional/pacientes', icon: Users },
  { label: 'Exercícios', to: '/profissional/exercicios', icon: Activity },
  { label: 'Materiais', to: '/profissional/materiais', icon: BookOpen },
  { label: 'Documentos', to: '/profissional/documentos', icon: FileText },
  { label: 'Meu perfil', to: '/profissional/perfil', icon: UserRound },
]

export function ProfessionalSidebar() {
  return (
    <aside className="pro-sidebar" aria-label="Menu profissional">
      <NavLink className="pro-sidebar__brand" to="/profissional" aria-label="Zura — painel profissional">
        <img src="/images/logo-zura.png" alt="Zura" />
        <span>PROFISSIONAL</span>
      </NavLink>

      <div className="pro-sidebar__section-label">MENU PRINCIPAL</div>
      <nav className="pro-sidebar__navigation" aria-label="Navegação profissional">
        {navigationItems.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            className={({ isActive }) => 'pro-sidebar__link' + (isActive ? ' is-active' : '')}
            to={to}
            key={to}
            end={end}
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="pro-sidebar__bottom">
        <span className="pro-sidebar__bottom-icon"><UserRound size={18} /></span>
        <span><strong>Área profissional</strong><small>Gerencie seu espaço Zura</small></span>
      </div>
    </aside>
  )
}
