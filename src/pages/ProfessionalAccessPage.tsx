import { ArrowLeft, BriefcaseBusiness } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export function ProfessionalAccessPage() {
  const location = useLocation()
  const email = (location.state as { demoEmail?: string } | null)?.demoEmail

  return (
    <main className="professional-placeholder">
      <Link className="professional-placeholder__brand" to="/">
        <img src="/images/logo-zura.png" alt="Zura" />
      </Link>
      <div className="professional-placeholder__card">
        <span className="professional-placeholder__icon"><BriefcaseBusiness size={26} /></span>
        <span className="section-kicker">AMBIENTE PROFISSIONAL</span>
        <h1>Seu espaço profissional está sendo preparado.</h1>
        <p>
          {email ? 'Acesso selecionado para ' + email + '. ' : ''}
          A interface de entrada está pronta. O painel profissional e a autenticação real serão conectados nas próximas etapas.
        </p>
        <Link className="professional-placeholder__back" to="/">
          <ArrowLeft size={17} /> Voltar ao login
        </Link>
      </div>
    </main>
  )
}
