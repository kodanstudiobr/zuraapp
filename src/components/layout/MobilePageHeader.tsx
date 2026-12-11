import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

type MobilePageHeaderProps = { title: string; onBack?: () => void }

export function MobilePageHeader({ title, onBack }: MobilePageHeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const returnToAccount = () => {
    const origin = location.state?.accountMenuOrigin
    if (location.state?.fromAccountMenu && typeof origin === 'string') {
      navigate(origin, { replace: true })
      return
    }
    navigate(-1)
  }
  return (
    <header className="mobile-fullscreen-header">
      <button type="button" aria-label="Voltar" onClick={onBack ?? returnToAccount}>
        <ArrowLeft size={23} />
      </button>
      <h1>{title}</h1>
      <span aria-hidden="true" />
    </header>
  )
}
