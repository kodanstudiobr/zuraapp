import { ArrowLeft, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ProfilePage() {
  return (
    <section className="profile-page">
      <div className="profile-page__top">
        <Link className="profile-page__back" to="/">
          <ArrowLeft size={17} /> Voltar ao início
        </Link>
        <span className="section-kicker">SUA CONTA</span>
        <h1>Meus dados</h1>
        <p>Confira as informações do seu perfil.</p>
      </div>

      <div className="profile-card">
        <div className="profile-card__identity">
          <div className="profile-card__avatar"><UserRound size={30} /></div>
          <div>
            <span className="section-kicker">PERFIL DO USUÁRIO</span>
            <h2>Marina</h2>
            <span className="profile-card__tag"><ShieldCheck size={14} /> Paciente</span>
          </div>
        </div>
        <div className="profile-card__divider" />
        <div className="profile-details">
          <div className="profile-detail">
            <span className="profile-detail__icon"><UserRound size={18} /></span>
            <div><span>Nome completo</span><strong>Marina</strong></div>
          </div>
          <div className="profile-detail">
            <span className="profile-detail__icon"><Mail size={18} /></span>
            <div><span>E-mail</span><strong>Não informado</strong></div>
          </div>
          <div className="profile-detail">
            <span className="profile-detail__icon"><Phone size={18} /></span>
            <div><span>Telefone</span><strong>Não informado</strong></div>
          </div>
        </div>
        <p className="profile-card__note">Essas informações serão preenchidas automaticamente quando o perfil estiver conectado aos dados reais da sua conta.</p>
      </div>
    </section>
  )
}
