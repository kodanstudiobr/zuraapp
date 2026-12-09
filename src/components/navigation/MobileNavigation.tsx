import { useEffect } from 'react'
import { BookOpen, Dumbbell, House, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const items = [
  { label: 'Início', to: '/', icon: House, isCurrent: (pathname: string, hash: string) => pathname === '/' && !hash },
  { label: 'Exercícios', to: '/#exercicios-titulo', icon: Dumbbell, isCurrent: (pathname: string, hash: string) => pathname.startsWith('/exercicios') || (pathname === '/' && hash === '#exercicios-titulo') },
  { label: 'Material', to: '/#materiais', icon: BookOpen, isCurrent: (pathname: string, hash: string) => pathname === '/' && hash === '#materiais' },
  { label: 'Perfil', to: '/perfil', icon: UserRound, isCurrent: (pathname: string) => pathname === '/perfil' },
]

export function MobileNavigation() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (location.pathname === '/' && !location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
  }, [location.pathname, location.hash])

  const goToHomeTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()

    if (location.pathname !== '/') {
      navigate('/')
      return
    }

    // Clear section hashes so the Home tab becomes active again.
    navigate('/', { replace: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return

    const targetId = decodeURIComponent(location.hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return (
    <nav className="mobile-navigation" aria-label="Navegação principal">
      {items.map(({ label, to, icon: Icon, isCurrent }) => {
        const active = isCurrent(location.pathname, location.hash)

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
