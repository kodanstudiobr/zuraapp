import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'
import { MobileAccountMenu } from './MobileAccountMenu'

const links = [
  { label: 'Início', to: '/paciente' },
  { label: 'Exercícios', to: '/paciente#exercicios-titulo' },
  { label: 'Material auxiliar', to: '/paciente#materiais' },
]

export function AppHeader() {
  const [profileOpen, setProfileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (location.pathname === '/paciente' && !location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
  }, [location.pathname])

  // Mantém a navegação do desktop sincronizada com a seção realmente visível,
  // inclusive ao entrar por link direto, atualizar a página ou rolar manualmente.
  useEffect(() => {
    if (location.pathname !== '/paciente') {
      setActiveSection(location.pathname.startsWith('/paciente/exercicios') ? 'Exercícios' : '')
      return
    }

    const updateActiveSection = () => {
      const header = document.querySelector<HTMLElement>('.app-header-shell')
      const activationLine = (header?.getBoundingClientRect().height ?? 0) + 90
      const exercises = document.getElementById('exercicios')
      const materials = document.getElementById('materiais')
      const pageTop = window.scrollY <= 40

      if (pageTop) {
        setActiveSection('Início')
      } else if (materials && materials.getBoundingClientRect().top <= activationLine) {
        setActiveSection('Material auxiliar')
      } else if (exercises && exercises.getBoundingClientRect().top <= activationLine) {
        setActiveSection('Exercícios')
      } else {
        setActiveSection('Início')
      }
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
  }, [location.pathname, location.hash])

  const goToHomeTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    setProfileOpen(false)
    if (location.pathname !== '/paciente') {
      navigate('/paciente')
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  const openProfile = () => {
    setProfileOpen(false)
    navigate('/paciente/perfil')
  }

  return (
    <>
      <div className="app-header-shell">
        <header className="app-header">
          <Link className="brand" to="/paciente" aria-label="Zura - início">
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
            <NotificationsPanel />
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
                <span className="profile-name">Marina</span>
                <ChevronDown className={profileOpen ? 'profile-button__chevron is-open' : 'profile-button__chevron'} size={14} />
              </button>
              {profileOpen && (
                <div className="profile-dropdown" role="menu">
                  <button type="button" role="menuitem" onClick={openProfile}>Meus dados</button>
                  <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); navigate('/paciente/documentos') }}>Meus Documentos</button>
                  <span className="profile-dropdown__divider" />
                  <button type="button" role="menuitem" className="profile-dropdown__logout" onClick={() => setProfileOpen(false)}>Sair</button>
                </div>
              )}
            </div>
            <MobileAccountMenu />
          </div>
        </header>
      </div>
      {location.pathname === '/paciente' && (
        <div className="mobile-greeting" aria-label="Saudação">
          <div className="mobile-greeting__copy">
            <h2>Olá, Marina! <span aria-hidden="true">👋</span></h2>
            <p>Que bom ter você por aqui.</p>
          </div>
        </div>
      )}
    </>
  )
}
