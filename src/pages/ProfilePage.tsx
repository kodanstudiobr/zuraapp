import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, MapPin, Phone, UserRound, X, Baby, CalendarDays } from 'lucide-react'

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

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') navigate('/')
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [navigate])

  return (
    <div className="profile-page">
      <button className="profile-page__back" type="button" onClick={() => navigate('/')}>
        <ArrowLeft size={17} /> <span className="profile-page__back-label">Voltar</span>
      </button>
      <section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <header className="profile-dialog__header">
          <div>
            <span className="section-kicker">SUA CONTA</span>
            <h1 id="profile-title">Meus dados</h1>
            <p>Informações cadastradas no seu perfil.</p>
          </div>
          <button className="profile-dialog__close" type="button" aria-label="Fechar meus dados" onClick={() => navigate('/')}>
            <X size={20} />
          </button>
        </header>
        <div className="profile-dialog__identity">
          <div className="profile-dialog__avatar"><UserRound size={27} /></div>
          <div><strong>Marina</strong><span>Perfil do paciente</span></div>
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
      </section>
    </div>
  )
}
