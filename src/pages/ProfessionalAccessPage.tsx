import { ArrowLeft, BriefcaseBusiness } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ProfessionalAccessPage() {
  return (
    <main className="professional-placeholder">
      <Link className="professional-placeholder__brand" to="/">
        <img src="/images/logo-zura.png" alt="Zura" />
      </Link>
      <div className="professional-placeholder__card">
        <span className="professional-placeholder__icon"><BriefcaseBusiness size={26} /></span>
        <span className="section-kicker">AMBIENTE PROFISSIONAL</span>
        <h1>Seu acesso profissional foi reconhecido.</h1>
        <p>
          Sua conta está autenticada e vinculada ao perfil profissional.
          O painel de gestão será desenvolvido nesta próxima etapa.
        </p>
        <Link className="professional-placeholder__back" to="/">
          <ArrowLeft size={17} /> Voltar ao login
        </Link>
      </div>
    </main>
  )
}
