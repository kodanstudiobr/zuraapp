import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Mail, MapPin, Phone, UserRound, X, Baby, CalendarDays } from 'lucide-react'
import { MobilePageHeader } from '../components/layout/MobilePageHeader'

const details = [
  { label: 'Nome completo', value: 'Não informado', icon: UserRound },
  { label: 'E-mail', value: 'Não informado', icon: Mail },
  { label: 'Telefone', value: 'Não informado', icon: Phone },
  { label: 'Endereço', value: 'Não informado', icon: MapPin },
  { label: 'Nome da criança', value: 'Não informado', icon: Baby },
  { label: 'Idade da criança', value: 'Não informado', icon: CalendarDays },
]

export function ProfilePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const returnToAccount = () => {
    const origin = location.state?.accountMenuOrigin
    if (typeof origin === 'string') navigate(origin, { replace: true })
    else navigate(-1)
  }

  useEffect(() => {
    // Account destinations opened as overlays must not reset the preserved page behind them.
    if (window.matchMedia('(min-width: 561px)').matches) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') returnToAccount()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [navigate, location.state])

  return (
    <div className="profile-page">
      <MobilePageHeader title="Minhas Informações" />
      <header className="documents-page__heading profile-page__heading">
        <span className="section-kicker">SUA CONTA</span>
        <h1>Minhas Informações</h1>
        <p>Informações cadastradas no seu perfil.</p>
      </header>
      <section className="profile-dialog" role="region" aria-labelledby="profile-title">
        <header className="profile-dialog__header">
          <div>
            <span className="section-kicker">SUA CONTA</span>
            <h1 id="profile-title">Meus dados</h1>
            <p>Informações cadastradas no seu perfil.</p>
          </div>
          <button className="profile-dialog__close" type="button" aria-label="Fechar meus dados" onClick={returnToAccount}>
            <X size={20} />
          </button>
        </header>
        <div className="profile-dialog__identity">
          <div className="profile-dialog__avatar"><UserRound size={27} /></div>
          <div><strong>Marina</strong><span>Perfil do usuário</span></div>
        </div>
        <div className="profile-dialog__details">
          {details.map(({ label, value, icon: Icon }) => (
            <div className="profile-dialog__detail" key={label}>
              <span className="profile-dialog__detail-icon"><Icon size={18} /></span>
              <div><span>{label}</span><strong>{value}</strong></div>
            </div>
          ))}
        </div>
        <p className="profile-dialog__note">Os dados serão exibidos conforme estiverem cadastrados na sua conta.</p>
        <button className="profile-dialog__close-action" type="button" onClick={() => navigate('/paciente')}>Fechar</button>
      </section>
    </div>
  )
}
