import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { UserRound, X, FileText, Undo2 } from 'lucide-react'
import { NotificationsPanel } from './NotificationsPanel'
import { supabase } from '../../lib/supabase'
import { SignOutModal } from '../ui/SignOutModal'

type MobileAccountMenuProps = { role?: 'patient' | 'professional' }

export function MobileAccountMenu({ role = 'patient' }: MobileAccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [userName, setUserName] = useState(role === 'professional' ? 'Profissional' : 'Marina')
  const [userEmail, setUserEmail] = useState('')
  const navigate = useNavigate()
  const pointerStart = useRef<{ y: number; time: number; pointerId: number } | null>(null)
  const closeTimer = useRef<number | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const dragOffsetRef = useRef(0)
  const [isClosing, setIsClosing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const profilePath = role === 'professional' ? '/profissional/perfil' : '/paciente/perfil'
  const documentsPath = role === 'professional' ? '/profissional/documentos' : '/paciente/documentos'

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
        ? fullName.trim()
        : email ? email.split('@')[0] : (role === 'professional' ? 'Profissional' : 'Marina'))
      setUserEmail(email)
    }
    void loadUser()
    return () => { active = false }
  }, [role])

  function closeSheet() {
    if (!isOpen || isClosing) return
    setIsClosing(true)
    closeTimer.current = window.setTimeout(() => {
      setIsOpen(false)
      setIsClosing(false)
      setIsDragging(false)
      pointerStart.current = null
      dragOffsetRef.current = 0
      setDragOffset(0)
      closeTimer.current = null
    }, 260)
  }

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSheet()
    }
    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, isClosing])

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
  }, [])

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
    else { dragOffsetRef.current = 0; setDragOffset(0) }
  }
  const handlePointerCancel = () => {
    pointerStart.current = null
    setIsDragging(false)
    dragOffsetRef.current = 0
    setDragOffset(0)
  }

  const openPage = (path: string) => {
    pointerStart.current = null
    dragOffsetRef.current = 0
    setDragOffset(0)
    setIsDragging(false)
    setIsClosing(false)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    closeTimer.current = null
    setIsOpen(false)
    navigate(path)
  }
  const handleLogout = () => {
    setLogoutOpen(true)
  }

  return (
    <>
      <button className="mobile-account-trigger" type="button" aria-label="Abrir menu da conta" aria-expanded={isOpen} onClick={() => { if (closeTimer.current !== null) window.clearTimeout(closeTimer.current); closeTimer.current = null; setIsClosing(false); setIsOpen(true) }}>
        <img className="profile-avatar-image" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" alt="" />
      </button>

      <SignOutModal isOpen={logoutOpen} onCancel={() => setLogoutOpen(false)} onSignedOut={() => navigate('/', { replace: true })} />

      {isOpen && createPortal(
        <div className={`mobile-account-layer${isClosing ? ' is-closing' : ''}`} onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeSheet()
        }}>
          <section className={`mobile-account-sheet${isClosing ? ' is-closing' : ''}${isDragging ? ' is-dragging' : ''}`} role="dialog" aria-modal="true" aria-label="Menu da conta" style={{ transform: `translateY(${dragOffset}px)` }}>
            <div
              className="mobile-account-sheet__handle"
              role="presentation"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerCancel}
            />
            <header className="mobile-account-sheet__header">
              <button className="mobile-account-sheet__close" type="button" aria-label="Fechar menu" onClick={closeSheet}><X size={25} /></button>
              <div className="mobile-account-sheet__identity">
                <span className="mobile-account-sheet__avatar"><img className="profile-avatar-image" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" alt="" /></span>
                <span className="mobile-account-sheet__user-copy"><strong>{userName}</strong><span className="mobile-account-sheet__email">{userEmail || 'Conta autenticada'}</span></span>
              </div>
              <NotificationsPanel triggerClassName="mobile-account-sheet__bell" role={role} />
            </header>

            <div className="mobile-account-sheet__cards">
              <button type="button" className="mobile-account-card" onClick={() => openPage(profilePath)}>
                <span className="mobile-account-card__icon"><UserRound size={21} /></span>
                <span>{role === 'professional' ? 'Meu perfil' : 'Minhas Informações'}</span>
              </button>
              <button type="button" className="mobile-account-card" onClick={() => openPage(documentsPath)}>
                <span className="mobile-account-card__icon"><FileText size={21} /></span>
                <span>Documentos</span>
              </button>
            </div>

            <button type="button" className="mobile-account-card mobile-account-card--logout" aria-label="Sair" title="Sair" onClick={handleLogout}>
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
