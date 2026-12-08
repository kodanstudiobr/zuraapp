import { ArrowRight } from 'lucide-react'

const exercises = [
  { title: 'Alongamento e mobilidade', category: 'MOBILIDADE', tone: 'cover--blue', number: '01' },
  { title: 'Movimentos para o dia a dia', category: 'MOVIMENTO', tone: 'cover--olive', number: '02' },
  { title: 'Coordenação e equilíbrio', category: 'COORDENAÇÃO', tone: 'cover--violet', number: '03' },
  { title: 'Fortalecimento funcional', category: 'FORTALECIMENTO', tone: 'cover--brown', number: '04' },
]

export function ExercisesPage() {
  return (
    <main className="exercises-page">
      <header className="exercises-page__heading">
        <span className="section-kicker">NO SEU RITMO</span>
        <h1>Exercícios</h1>
        <p>Atividades selecionadas para acompanhar sua evolução.</p>
      </header>

      <section className="exercise-grid" aria-label="Lista de exercícios">
        {exercises.map((exercise) => (
          <article className="exercise-card" key={exercise.number}>
            <div className={`exercise-card__cover ${exercise.tone}`}>
              <span className="cover-number">{exercise.number}</span>
              <span className="cover-word">ZURA<br />EM MOVIMENTO</span>
              <span className="cover-category">{exercise.category}</span>
            </div>
            <div className="exercise-card__info">
              <h3>{exercise.title}</h3>
              <span>Ver exercício <ArrowRight size={14} /></span>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
