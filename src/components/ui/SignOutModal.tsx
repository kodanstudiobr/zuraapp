import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { supabase } from '../../lib/supabase'

type SignOutModalProps = {
  isOpen: boolean
  onCancel: () => void
  onSignedOut: () => void
}

export function SignOutModal({ isOpen, onCancel, onSignedOut }: SignOutModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) onCancel()
    }
    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, isSubmitting, onCancel])

  if (!isOpen) return null

  const handleSignOut = async () => {
    if (!supabase) {
      setError('Não foi possível conectar ao serviço de autenticação. Tente novamente.')
      return
    }
    setIsSubmitting(true)
    setError('')
    const { error: signOutError } = await supabase.auth.signOut()
    setIsSubmitting(false)
    if (signOutError) {
      setError('Não foi possível encerrar sua sessão. Verifique sua conexão e tente novamente.')
      return
    }
    onSignedOut()
  }

  return createPortal(
    <div className="zura-confirm-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSubmitting) onCancel()
    }}>
      <section className="zura-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="zura-signout-title">
        <h2 id="zura-signout-title">Deseja realmente sair do Zura?</h2>
        {error && <p className="zura-confirm-modal__error" role="alert">{error}</p>}
        <div className="zura-confirm-modal__actions">
          <button className="pro-primary-button zura-confirm-modal__danger" type="button" onClick={() => void handleSignOut()} disabled={isSubmitting}>
            {isSubmitting ? 'Saindo...' : 'Sair'}
          </button>
          <button className="pro-secondary-button" type="button" onClick={onCancel} disabled={isSubmitting}>Continuar</button>
        </div>
      </section>
    </div>,
    document.body,
  )
}
