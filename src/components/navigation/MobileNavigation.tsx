import { useEffect, useState } from 'react'
import { BookOpen, Dumbbell, FileText, House } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const items = [
  { label: 'Início', to: '/paciente', icon: House, isCurrent: (pathname: string, hash: string) => pathname === '/paciente' && !hash },
  { label: 'Exercícios', to: '/paciente#exercicios-titulo', icon: Dumbbell, isCurrent: (pathname: string, hash: string) => pathname.startsWith('/paciente/exercicios') || (pathname === '/paciente' && hash === '#exercicios-titulo') },
  { label: 'Material', to: '/paciente#materiais', icon: BookOpen, isCurrent: (pathname: string, hash: string) => pathname === '/paciente' && hash === '#materiais' },
  { label: 'Documentos', to: '/paciente/documentos', icon: FileText },
]

export function MobileNavigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('Início')

  useEffect(() => {
    if (location.pathname === '/paciente' && !location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
  }, [location.pathname, location.hash])

  const goToHomeTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()

    if (location.pathname !== '/paciente') {
      navigate('/paciente')
      return
    }

    // Clear section hashes so the Home tab becomes active again.
    navigate('/paciente', { replace: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  // Atualiza a aba selecionada conforme a seção visível, não apenas pelo hash.
  useEffect(() => {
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
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (location.pathname !== '/paciente' || !location.hash) return

    const targetId = decodeURIComponent(location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon }) => {
        const active = activeSection === label

        return (
          <Link
            className={`mobile-navigation__item${active ? ' is-active' : ''}`}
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
