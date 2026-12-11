import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { UserRound, X, FileText, Undo2 } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'

export function MobileAccountMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const touchStartY = useRef<number | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const dragOffsetRef = useRef(0)
  const [isClosing, setIsClosing] = useState(false)
  const [originPath, setOriginPath] = useState(location.pathname)
  const touchStartTime = useRef<number>(0)
  const lastTouch = useRef<{ y: number; time: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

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

  const closeSheet = () => {
    setIsClosing(true)
    window.setTimeout(() => {
      setIsOpen(false)
      setIsClosing(false)
      dragOffsetRef.current = 0
      setDragOffset(0)
    }, 260)
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null
    touchStartTime.current = Date.now()
    lastTouch.current = { y: event.touches[0]?.clientY ?? 0, time: Date.now() }
    dragOffsetRef.current = 0
    setDragOffset(0)
    setIsDragging(true)
  }

  const handleTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartY.current === null) return
    const delta = event.touches[0].clientY - touchStartY.current
    const nextOffset = Math.max(0, Math.min(delta, 520))
    dragOffsetRef.current = nextOffset
    setDragOffset(nextOffset)
    lastTouch.current = { y: event.touches[0].clientY, time: Date.now() }
  }

  const handleTouchEnd = () => {
    const last = lastTouch.current
    const elapsed = last ? Math.max(1, last.time - touchStartTime.current) : 1
    const velocity = last ? Math.max(0, (last.y - (touchStartY.current ?? last.y)) / elapsed) : 0
    const shouldClose = dragOffsetRef.current > 160 || (dragOffsetRef.current > 45 && velocity > 1.15)
    setIsDragging(false)
    if (shouldClose) closeSheet()
    else {
      dragOffsetRef.current = 0
      setDragOffset(0)
    }
    touchStartY.current = null
    lastTouch.current = null
  }

  const openPage = (path: string) => {
    navigate(path, { state: { fromAccountMenu: true, accountMenuOrigin: originPath } })
  }

  return (
    <>
      <button className="mobile-account-trigger" type="button" aria-label="Abrir menu da conta" aria-expanded={isOpen} onClick={() => { setOriginPath(location.pathname); setIsClosing(false); setIsOpen(true) }}>
        <UserRound size={20} />
      </button>

      {isOpen && createPortal(
        <div className={`mobile-account-layer${location.pathname !== originPath ? ' is-away' : ''}`} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <section className={`mobile-account-sheet${isClosing ? " is-closing" : ""}${isDragging ? " is-dragging" : ""}`} role="dialog" aria-modal="true" aria-label="Menu da conta" style={{ transform: `translateY(${dragOffset}px)` }}>
            <header className="mobile-account-sheet__header" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
              <button className="mobile-account-sheet__close" type="button" aria-label="Fechar menu" onClick={closeSheet}>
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

            <button type="button" className="mobile-account-card mobile-account-card--logout" aria-label="Sair" title="Sair" onClick={closeSheet}>
              <Undo2 size={24} />
              <span>Sair do aplicativo</span>
            </button>
          </section>
        </div>,
        document.body,
      )}
    </>
  )
}
