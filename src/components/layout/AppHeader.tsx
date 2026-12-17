import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Plus } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'
import { MobileAccountMenu } from './MobileAccountMenu'
import { supabase } from '../../lib/supabase'
import { SignOutModal } from '../ui/SignOutModal'

type AppHeaderProps = { role?: 'patient' | 'professional' }

const patientLinks = [
  { label: 'Início', to: '/paciente' },
  { label: 'Exercícios', to: '/paciente#exercicios-titulo' },
  { label: 'Material auxiliar', to: '/paciente#materiais' },
]
const professionalLinks = [
  { label: 'Início', to: '/profissional' },
  { label: 'Pacientes', to: '/profissional/pacientes' },
  { label: 'Exercícios', to: '/profissional/exercicios' },
  { label: 'Materiais', to: '/profissional/materiais' },
  { label: 'Documentos', to: '/profissional/documentos' },
]

export function AppHeader({ role = 'patient' }: AppHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [userName, setUserName] = useState(role === 'professional' ? 'Profissional' : 'Marina')
  const location = useLocation()
  const navigate = useNavigate()
  const isProfessional = role === 'professional'
  const links = isProfessional ? professionalLinks : patientLinks
  const homePath = isProfessional ? '/profissional' : '/paciente'
  const profilePath = isProfessional ? '/profissional/perfil' : '/paciente/perfil'
  const documentsPath = isProfessional ? '/profissional/documentos' : '/paciente/documentos'

  useEffect(() => {
    let active = true
    const loadUser = async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!active || !data.user) return
      const metadata = data.user.user_metadata ?? {}
      const fullName = metadata.full_name || metadata.name || metadata.nome
      const email = data.user.email ?? ''
      setUserName(typeof fullName === 'string' && fullName.trim()
        ? fullName.trim().split(/\s+/)[0]
        : email ? email.split('@')[0] : (isProfessional ? 'Profissional' : 'Marina'))
    }
    void loadUser()
    return () => { active = false }
  }, [isProfessional])

  useEffect(() => {
    if (location.pathname === homePath && !location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
  }, [location.pathname, location.hash, homePath])

  useEffect(() => {
    if (isProfessional) {
      const current = location.pathname
      if (current === '/profissional') setActiveSection('Início')
      else if (current.startsWith('/profissional/pacientes')) setActiveSection('Pacientes')
      else if (current.startsWith('/profissional/exercicios')) setActiveSection('Exercícios')
      else if (current.startsWith('/profissional/materiais')) setActiveSection('Materiais')
      else if (current.startsWith('/profissional/documentos')) setActiveSection('Documentos')
      else setActiveSection('')
      return
    }

    if (location.pathname !== '/paciente') {
      setActiveSection(location.pathname.startsWith('/paciente/exercicios') ? 'Exercícios' : '')
      return
    }

    const updateActiveSection = () => {
      const header = document.querySelector<HTMLElement>('.app-header-shell')
      const activationLine = (header?.getBoundingClientRect().height ?? 0) + 90
      const exercises = document.getElementById('exercicios')
      const materials = document.getElementById('materiais')
      if (window.scrollY <= 40) setActiveSection('Início')
      else if (materials && materials.getBoundingClientRect().top <= activationLine) setActiveSection('Material auxiliar')
      else if (exercises && exercises.getBoundingClientRect().top <= activationLine) setActiveSection('Exercícios')
      else setActiveSection('Início')
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    window.addEventListener('hashchange', updateActiveSection)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
      window.removeEventListener('hashchange', updateActiveSection)
    }
  }, [isProfessional, location.pathname, location.hash])

  const goToHomeTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    setProfileOpen(false)
    if (location.pathname !== homePath) {
      navigate(homePath)
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  const openProfile = () => {
    setProfileOpen(false)
    navigate(profilePath)
  }

  const handleLogout = () => {
    setProfileOpen(false)
    setLogoutOpen(true)
  }

  return (
    <>
      <div className="app-header-shell">
        <header className="app-header">
          <Link className="brand" to={homePath} aria-label="Zura - início">
            <img className="brand-logo" src="/images/logo-zura.png" alt="Zura" />
          </Link>

          <nav className="desktop-navigation" aria-label="Navegação principal">
            {links.map(({ label, to }) => {
              const isActive = activeSection === label
              return (
                <Link
                  className={`desktop-navigation__link${isActive ? ' is-active' : ''}`}
                  to={to}
                  key={label}
                  onClick={label === 'Início' ? goToHomeTop : undefined}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          <div className="header-actions">
            <NotificationsPanel role={role} />
            <div className="profile-menu">
              <button
                className="profile-button"
                type="button"
                aria-label="Abrir menu do perfil"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <img className="profile-avatar-image" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" alt="" />
                <span className="profile-name">{userName}</span>
                <ChevronDown className={profileOpen ? 'profile-button__chevron is-open' : 'profile-button__chevron'} size={14} />
              </button>
              {profileOpen && (
                <div className="profile-dropdown" role="menu">
                  <button type="button" role="menuitem" onClick={openProfile}>{isProfessional ? 'Meu perfil' : 'Meus dados'}</button>
                  <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); navigate(documentsPath) }}>Meus Documentos</button>
                  <span className="profile-dropdown__divider" />
                  <button type="button" role="menuitem" className="profile-dropdown__logout" onClick={handleLogout}>Sair</button>
                </div>
              )}
            </div>
            <MobileAccountMenu role={role} />
          </div>
        </header>
      </div>
      <SignOutModal isOpen={logoutOpen} onCancel={() => setLogoutOpen(false)} onSignedOut={() => navigate('/', { replace: true })} />
      {(location.pathname === homePath) && (
        <div className={`mobile-greeting${isProfessional ? ' mobile-greeting--professional' : ''}`} aria-label="Saudação">
          <div className="mobile-greeting__copy">
            <h2>Olá, {userName}! <span aria-hidden="true">👋</span></h2>
            <p>Que bom ter você por aqui.</p>
          </div>
          {isProfessional && (
            <Link className="mobile-greeting__action" to="/profissional/pacientes">
              <Plus size={17} /> Novo usuário
            </Link>
          )}
        </div>
      )}
    </>
  )
}
