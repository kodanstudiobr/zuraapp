import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { UserRound, X, FileText, Undo2 } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'

export function MobileAccountMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const pointerStart = useRef<{ y: number; time: number; pointerId: number } | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const dragOffsetRef = useRef(0)
  const [isClosing, setIsClosing] = useState(false)
  const [originPath, setOriginPath] = useState(location.pathname)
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

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    if (!event.isPrimary || event.button !== 0) return
    pointerStart.current = { y: event.clientY, time: performance.now(), pointerId: event.pointerId }
    event.currentTarget.setPointerCapture(event.pointerId)
    dragOffsetRef.current = 0
    setDragOffset(0)
    setIsDragging(true)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!pointerStart.current || pointerStart.current.pointerId !== event.pointerId) return
    const delta = event.clientY - pointerStart.current.y
    const nextOffset = Math.max(0, Math.min(delta, 600))
    dragOffsetRef.current = nextOffset
    setDragOffset(nextOffset)
  }

  const handlePointerEnd = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerStart.current
    if (!start || start.pointerId !== event.pointerId) return
    const elapsed = Math.max(1, performance.now() - start.time)
    const velocity = Math.max(0, (event.clientY - start.y) / elapsed)
    const shouldClose = dragOffsetRef.current > 135 || (dragOffsetRef.current > 35 && velocity > 0.85)
    pointerStart.current = null
    setIsDragging(false)
    if (shouldClose) closeSheet()
    else {
      dragOffsetRef.current = 0
      setDragOffset(0)
    }
  }

  const handlePointerCancel = () => {
    pointerStart.current = null
    setIsDragging(false)
    dragOffsetRef.current = 0
    setDragOffset(0)
  }

  const openPage = (path: string) => {
    navigate(path, { state: { fromAccountMenu: true, accountMenuOrigin: originPath, backgroundLocation: location } })
  }

  return (
    <>
      <button className="mobile-account-trigger" type="button" aria-label="Abrir menu da conta" aria-expanded={isOpen} onClick={() => { setOriginPath(location.pathname); setIsClosing(false); setIsOpen(true) }}>
        <img className="profile-avatar-image" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" alt="" />
      </button>

      {isOpen && createPortal(
        <div className={`mobile-account-layer${location.pathname !== originPath ? ' is-away' : ''}`} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <section className={`mobile-account-sheet${isClosing ? " is-closing" : ""}${isDragging ? " is-dragging" : ""}`} role="dialog" aria-modal="true" aria-label="Menu da conta" style={{ transform: `translateY(${dragOffset}px)` }}>
            <header className="mobile-account-sheet__header" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerEnd} onPointerCancel={handlePointerCancel}>
              <button className="mobile-account-sheet__close" type="button" aria-label="Fechar menu" onClick={closeSheet}>
                <X size={25} />
              </button>
              <div className="mobile-account-sheet__identity">
                <span className="mobile-account-sheet__avatar"><img className="profile-avatar-image" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" alt="" /></span>
                <span className="mobile-account-sheet__user-copy"><strong>Marina</strong><span className="mobile-account-sheet__email">usuario@email.com</span></span>
              </div>
              <NotificationsPanel triggerClassName="mobile-account-sheet__bell" />
            </header>

            <div className="mobile-account-sheet__cards">
              <button type="button" className="mobile-account-card" onClick={() => openPage('/paciente/perfil')}>
                <span className="mobile-account-card__icon"><UserRound size={21} /></span>
                <span>Minhas Informações</span>
              </button>
              <button type="button" className="mobile-account-card" onClick={() => openPage('/paciente/documentos')}>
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
