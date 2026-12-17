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
    <header className="notifications-drawer__header mobile-fullscreen-header">
      <button className="notifications-drawer__back" type="button" aria-label="Voltar" onClick={onBack ?? returnToAccount}>
        <ArrowLeft size={22} />
      </button>
      <div className="notifications-drawer__heading">
        <h2>{title}</h2>
      </div>
      <span aria-hidden="true" />
    </header>
  )
}
