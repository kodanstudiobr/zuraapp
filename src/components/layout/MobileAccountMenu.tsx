import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { UserRound, X, FileText, LogOut } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'

export function MobileAccountMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const touchStartY = useRef<number | null>(null)
  const [dragOffset, setDragOffset] = useState(0)

  useEffect(() => {
    if (location.state?.openAccountMenu) {
      setIsOpen(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  const handleTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartY.current === null) return
    const delta = event.touches[0].clientY - touchStartY.current
    if (delta > 0) setDragOffset(Math.min(delta, 260))
  }

  const handleTouchEnd = () => {
    if (dragOffset > 100) setIsOpen(false)
    setDragOffset(0)
    touchStartY.current = null
  }

  const openPage = (path: string) => {
    setIsOpen(false)
    navigate(path, { state: { fromAccountMenu: true } })
  }

  return (
    <>
      <button className="mobile-account-trigger" type="button" aria-label="Abrir menu da conta" aria-expanded={isOpen} onClick={() => setIsOpen(true)}>
        <UserRound size={20} />
      </button>

      {isOpen && (
        <div className="mobile-account-layer" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <section className="mobile-account-sheet" role="dialog" aria-modal="true" aria-label="Menu da conta" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} style={{ transform: `translateY(${dragOffset}px)` }}>\n            <div className="mobile-account-sheet__handle" aria-hidden="true" />
            <header className="mobile-account-sheet__header">
              <button className="mobile-account-sheet__close" type="button" aria-label="Fechar menu" onClick={() => setIsOpen(false)}>
                <X size={25} />
              </button>
              <div className="mobile-account-sheet__identity">
                <span className="mobile-account-sheet__avatar"><UserRound size={22} /></span>
                <strong>Marina</strong>
              </div>
              <NotificationsPanel triggerClassName="mobile-account-sheet__bell" />
            </header>

            <div className="mobile-account-sheet__cards">
              <button type="button" className="mobile-account-card" onClick={() => openPage('/perfil')}>
                <span className="mobile-account-card__icon"><UserRound size={21} /></span>
                <span>Minhas Informações</span>
              </button>
              <button type="button" className="mobile-account-card" onClick={() => openPage('/documentos')}>
                <span className="mobile-account-card__icon"><FileText size={21} /></span>
                <span>Documentos</span>
              </button>
            </div>

            <button type="button" className="mobile-account-sheet__logout" onClick={() => setIsOpen(false)}>
              <LogOut size={18} /> Sair
            </button>
          </section>
        </div>
      )}
    </>
  )
}
