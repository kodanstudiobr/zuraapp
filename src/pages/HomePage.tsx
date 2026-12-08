import { ArrowRight, Play, ChevronRight } from 'lucide-react'

const exercises = [
  { title: 'Alongamento e mobilidade', category: 'MOBILIDADE', tone: 'cover--blue', number: '01' },
  { title: 'Movimentos para o dia a dia', category: 'MOVIMENTO', tone: 'cover--olive', number: '02' },
  { title: 'Coordenação e equilíbrio', category: 'COORDENAÇÃO', tone: 'cover--violet', number: '03' },
  { title: 'Fortalecimento funcional', category: 'FORTALECIMENTO', tone: 'cover--brown', number: '04' },
]

const materials = [
  { title: 'Guia de orientações', detail: 'PDF · 8 páginas', tone: 'material-cover--sand' },
  { title: 'Rotina de atividades', detail: 'PDF · 5 páginas', tone: 'material-cover--green' },
  { title: 'Cuidados e recomendações', detail: 'PDF · 6 páginas', tone: 'material-cover--lilac' },
]

export function HomePage() {
  return (
    <main className="home-page" id="inicio">
      <section className="hero-banner" aria-label="Mensagem de destaque">
        <div className="hero-banner__content">
          <span className="section-kicker">SEU ESPAÇO DE CUIDADO</span>
          <h1>Pequenos passos.<br /><span>Grandes conquistas.</span></h1>
          <p>Um espaço feito para acompanhar sua jornada, no seu ritmo.</p>
        </div>
        <span className="hero-banner__orb hero-banner__orb--one" />
        <span className="hero-banner__orb hero-banner__orb--two" />
      </section>

      <section className="welcome-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">UM RECADO PARA VOCÊ</span>
            <h2>Boas-vindas ao seu espaço!</h2>
            <p>Preparamos este conteúdo para começar sua jornada com você.</p>
          </div>
        </div>
        <div className="welcome-video">
          <div className="welcome-video__art">
            <span className="welcome-video__play"><Play size={22} fill="currentColor" /></span>
            <span className="welcome-video__label">VÍDEO DE BOAS-VINDAS</span>
          </div>
          <div className="welcome-video__caption">
            <span>Uma mensagem especial do seu profissional</span>
            <span className="video-duration">02:35</span>
          </div>
        </div>
      </section>

      <section className="content-section" id="exercicios">
        <div className="section-heading section-heading--row">
          <div>
            <span className="section-kicker">NO SEU RITMO</span>
            <h2>Seus exercícios</h2>
            <p>Atividades selecionadas para você.</p>
          </div>
          <a className="see-all-link" href="#exercicios">Ver todos <ArrowRight size={16} /></a>
        </div>
        <div className="horizontal-cards">
          {exercises.map((exercise) => (
            <article className="exercise-card" key={exercise.number}>
              <div className={`exercise-card__cover ${exercise.tone}`}>
                <span className="cover-number">{exercise.number}</span>
                <span className="cover-word">ZURA<br />EM MOVIMENTO</span>
                <span className="cover-category">{exercise.category}</span>
              </div>
              <div className="exercise-card__info">
                <h3>{exercise.title}</h3>
                <span>Ver exercício <ChevronRight size={14} /></span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section materials-section" id="materiais">
        <div className="section-heading section-heading--row">
          <div>
            <span className="section-kicker">PARA CONSULTAR QUANDO QUISER</span>
            <h2>Material auxiliar</h2>
            <p>Informações e orientações para ter sempre por perto.</p>
          </div>
          <a className="see-all-link" href="#materiais">Ver todos <ArrowRight size={16} /></a>
        </div>
        <div className="material-grid">
          {materials.map((material) => (
            <article className="material-card" key={material.title}>
              <div className={`material-card__cover ${material.tone}`}>
                <span className="material-card__brand">ZURA <span>•</span> MATERIAL DE APOIO</span>
                <strong>{material.title}</strong>
                <span className="material-card__format">GUIA DIGITAL</span>
              </div>
              <div className="material-card__info">
                <div><h3>{material.title}</h3><p>{material.detail}</p></div>
                <button type="button" aria-label={`Abrir ${material.title}`}><ArrowRight size={17} /></button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}