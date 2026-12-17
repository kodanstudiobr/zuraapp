import { useEffect, useState } from 'react'
import { BookOpen, Dumbbell, FileText, House, Users } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

type MobileNavigationProps = { role?: 'patient' | 'professional' }

const patientItems = [
  { label: 'Início', to: '/paciente', icon: House },
  { label: 'Exercícios', to: '/paciente#exercicios-titulo', icon: Dumbbell },
  { label: 'Material', to: '/paciente#materiais', icon: BookOpen },
  { label: 'Documentos', to: '/paciente/documentos', icon: FileText },
]
const professionalItems = [
  { label: 'Início', to: '/profissional', icon: House },
  { label: 'Pacientes', to: '/profissional/pacientes', icon: Users },
  { label: 'Exercícios', to: '/profissional/exercicios', icon: Dumbbell },
  { label: 'Materiais', to: '/profissional/materiais', icon: BookOpen },
  { label: 'Documentos', to: '/profissional/documentos', icon: FileText },
]

export function MobileNavigation({ role = 'patient' }: MobileNavigationProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('Início')
  const items = role === 'professional' ? professionalItems : patientItems
  const homePath = role === 'professional' ? '/profissional' : '/paciente'

  useEffect(() => {
    if (role === 'professional') {
      const path = location.pathname
      if (path === '/profissional') setActiveSection('Início')
      else if (path.startsWith('/profissional/pacientes')) setActiveSection('Pacientes')
      else if (path.startsWith('/profissional/exercicios')) setActiveSection('Exercícios')
      else if (path.startsWith('/profissional/materiais')) setActiveSection('Materiais')
      else if (path.startsWith('/profissional/documentos')) setActiveSection('Documentos')
      else setActiveSection('')
      return
    }

    if (location.pathname === '/paciente/documentos') {
      setActiveSection('Documentos')
      return
    }
    if (location.pathname.startsWith('/paciente/exercicios')) {
      setActiveSection('Exercícios')
      return
    }
    if (location.pathname !== '/paciente') {
      setActiveSection('')
      return
    }

    const updateActiveSection = () => {
      const header = document.querySelector<HTMLElement>('.app-header-shell')
      const activationLine = (header?.getBoundingClientRect().height ?? 0) + 90
      const exercises = document.getElementById('exercicios')
      const materials = document.getElementById('materiais')
      if (window.scrollY <= 40) setActiveSection('Início')
      else if (materials && materials.getBoundingClientRect().top <= activationLine) setActiveSection('Material')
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
  }, [role, location.pathname, location.hash])

  useEffect(() => {
    if (location.pathname !== homePath || !location.hash) return
    const targetId = decodeURIComponent(location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash, homePath])

  const goToHomeTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (location.pathname !== homePath) {
      navigate(homePath)
      return
    }
    navigate(homePath, { replace: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon }) => {
        const active = activeSection === label
        return (
          <Link
            className={\`mobile-navigation__item\${active ? ' is-active' : ''}\`}
            key={label}
            to={to}
            onClick={label === 'Início' ? goToHomeTop : undefined}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={21} strokeWidth={2} />
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
