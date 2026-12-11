import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

type MobilePageHeaderProps = { title: string; onBack?: () => void }

export function MobilePageHeader({ title, onBack }: MobilePageHeaderProps) {
  const navigate = useNavigate()
  return (
    <header className="mobile-fullscreen-header">
      <button type="button" aria-label="Voltar" onClick={onBack ?? (() => navigate('/', { state: { openAccountMenu: true } }))}>
        <ArrowLeft size={23} />
      </button>
      <h1>{title}</h1>
      <span aria-hidden="true" />
    </header>
  )
}
