import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useExerciseLibrary } from '../lib/exerciseStore'
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'

const materials = [
  { title: 'Guia de orientações', detail: 'PDF · 8 páginas', tone: 'material-cover--sand' },
  { title: 'Rotina de atividades', detail: 'PDF · 5 páginas', tone: 'material-cover--green' },
  { title: 'Cuidados e recomendações', detail: 'PDF · 6 páginas', tone: 'material-cover--lilac' },
]

/* Temporary presentation-only baby photos from Unsplash; replace with the professional's real exercise covers later. */
const demoBabyCoverImages = [
  'https://images.unsplash.com/photo-1757693075405-f0b9f605af19?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1765947380508-2b502adf7515?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1664913911383-b36d045a2e99?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1769238544259-263da8fc8ce7?auto=format&fit=crop&w=1200&q=85',
]

export function HomePage() {
  const [selectedMaterial, setSelectedMaterial] = useState<(typeof materials)[number] | null>(null)
  const exerciseLibrary = useExerciseLibrary()
  const [libraryQuery, setLibraryQuery] = useState('')
  const normalizedLibraryQuery = libraryQuery.trim().toLocaleLowerCase('pt-BR')
  const filteredExercises = exerciseLibrary.filter((exercise) =>
    !normalizedLibraryQuery || `${exercise.title} ${exercise.category} ${exercise.description}`.toLocaleLowerCase('pt-BR').includes(normalizedLibraryQuery),
  )
  const filteredMaterials = materials.filter((material) =>
    !normalizedLibraryQuery || `${material.title} ${material.detail}`.toLocaleLowerCase('pt-BR').includes(normalizedLibraryQuery),
  )
  const [activeExercise, setActiveExercise] = useState(0)
  const [maxExerciseIndex, setMaxExerciseIndex] = useState(0)
  const [exerciseStep, setExerciseStep] = useState(267)
  const [maxExerciseOffset, setMaxExerciseOffset] = useState(0)
  const exerciseViewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const viewport = exerciseViewportRef.current
    if (!viewport) return

    const updateCarouselLimit = () => {
      const track = viewport.querySelector<HTMLElement>('.exercise-carousel__track')
      const firstCard = track?.querySelector<HTMLElement>('.exercise-card')
      if (!track || !firstCard) return
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
      const cardWidth = firstCard.getBoundingClientRect().width
      const step = cardWidth + gap
      const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth)
      const nextMax = Math.ceil(maxOffset / step)
      setExerciseStep(step)
      setMaxExerciseOffset(maxOffset)
      setMaxExerciseIndex(nextMax)
      setActiveExercise((current) => Math.min(current, nextMax))
    }

    updateCarouselLimit()
    const observer = new ResizeObserver(updateCarouselLimit)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [filteredExercises.length])

  useEffect(() => {
    setActiveExercise(0)
  }, [normalizedLibraryQuery])

  useEffect(() => {
    if (normalizedLibraryQuery) return
    const carouselTimer = window.setInterval(() => {
      setActiveExercise((current) => current >= maxExerciseIndex ? 0 : current + 1)
    }, 5500)
    return () => window.clearInterval(carouselTimer)
  }, [activeExercise, maxExerciseIndex, normalizedLibraryQuery])

  useEffect(() => {
    if (!selectedMaterial) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedMaterial(null)
    }
    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [selectedMaterial])

  return (
    <main className="home-page" id="inicio">
            <section className="hero-banner" aria-label="Mensagem de destaque">
        <picture className="hero-banner__picture">
          <source media="(max-width: 560px)" srcSet="/images/imagem-banner-mobile.jpeg" />
          <img className="hero-banner__image" src="/images/imagem-banner-desktop.jpeg" alt="Imagem de destaque do espaço Zura" />
        </picture>
        <div className="hero-banner__scrim" />
        <div className="hero-banner__content">
          <span className="section-kicker">SEU ESPAÇO DE CUIDADO</span>
          <h1>Conhecimento especializado.<br /><span>No seu alcance.</span></h1>
          <p>Conteúdos exclusivos, orientações e materiais selecionados para você.</p>
        </div>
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
          <div className="welcome-video__embed">
            <iframe
              src="https://www.youtube.com/embed/RzdsqRHX8Ds"
              title="Vídeo de boas-vindas"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="welcome-video__caption">
            <span>Uma mensagem especial do seu profissional</span>
            <span className="video-duration">VÍDEO</span>
          </div>
        </div>
      </section>

      <section className="library-search" aria-label="Buscar na biblioteca">
        <label className="library-search__field">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={libraryQuery}
            onChange={(event) => setLibraryQuery(event.target.value)}
            placeholder="Buscar exercícios ou materiais..."
            aria-label="Buscar exercícios ou materiais"
          />
          {libraryQuery && (
            <button type="button" aria-label="Limpar busca" onClick={() => setLibraryQuery('')}>
              <X size={17} />
            </button>
          )}
        </label>

      </section>

      <section className="content-section" id="exercicios">
        <div className="section-heading section-heading--row">
          <div>
            <h2 id="exercicios-titulo">Exercícios</h2>
            <p>Atividades selecionadas para você.</p>
          </div>
        </div>
        <div className="exercise-carousel" aria-label="Carrossel de exercícios">
          <div className="exercise-carousel__viewport" ref={exerciseViewportRef}>
            <div
              className="exercise-carousel__track"
              style={{ transform: `translateX(-${Math.min(activeExercise * exerciseStep, maxExerciseOffset)}px)` }}
            >
              {filteredExercises.map((exercise, index) => (
                <Link
                  className="exercise-card exercise-card--clickable"
                  key={exercise.title}
                  to={`/paciente/exercicios/${exercise.slug}`}
                  aria-label={`Abrir trilha: ${exercise.title}`}
                >
                  <div className={`exercise-card__cover exercise-card__cover--photo ${exercise.tone} has-cover-image`}>
                    <img
                      className="exercise-card__cover-image"
                      src={exercise.coverImage || demoBabyCoverImages[index % demoBabyCoverImages.length]}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="cover-category">{exercise.category}</span>
                    <h3 className="exercise-card__title">{exercise.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          {filteredExercises.length === 0 && normalizedLibraryQuery ? (
            <p className="library-search__empty">Nenhum exercício corresponde à sua busca.</p>
          ) : (
          <div className="exercise-carousel__controls">
            <button className="exercise-carousel__arrow" type="button" aria-label="Exercícios anteriores" disabled={activeExercise === 0}
              onClick={() => setActiveExercise((current) => Math.max(0, current - 1))}>
              <ChevronLeft size={18} />
            </button>
            <div className="exercise-carousel__indicators" role="group" aria-label="Selecionar posição do carrossel">
              {Array.from({ length: maxExerciseIndex + 1 }, (_, index) => index).map((index) => (
                <button
                  className={`exercise-carousel__dot${activeExercise === index ? ' is-active' : ''}`}
                  type="button"
                  key={index}
                  aria-label={`Ir para a posição ${index + 1} do carrossel`}
                  aria-current={activeExercise === index ? 'true' : undefined}
                  onClick={() => setActiveExercise(index)}
                />
              ))}
            </div>
            <button className="exercise-carousel__arrow" type="button" aria-label="Próximos exercícios" disabled={activeExercise >= maxExerciseIndex}
              onClick={() => setActiveExercise((current) => Math.min(maxExerciseIndex, current + 1))}>
              <ChevronRight size={18} />
            </button>
          </div>
          )}
        </div>
      </section>

      <section className="content-section materials-section" id="materiais">
        <div className="section-heading section-heading--row">
          <div>
            <h2>Material auxiliar</h2>
            <p>Informações e orientações para ter sempre por perto.</p>
          </div>
        </div>
        <div className="material-grid">
          {filteredMaterials.map((material) => (
            <button className="material-card material-card--button" key={material.title} type="button" onClick={() => setSelectedMaterial(material)}>
              <div className={`material-card__cover ${material.tone}`}>
                <span className="material-card__brand">ZURA <span>•</span> MATERIAL DE APOIO</span>
                <strong>{material.title}</strong>
                <span className="material-card__format">GUIA DIGITAL</span>
              </div>
              <div className="material-card__info">
                <div><h3>{material.title}</h3><p>{material.detail}</p></div>
                <span className="material-card__open" aria-hidden="true"><ArrowRight size={17} /></span>
              </div>
            </button>
          ))}
          {filteredMaterials.length === 0 && normalizedLibraryQuery && <p className="library-search__empty">Nenhum material corresponde à sua busca.</p>}
        </div>
      </section>

      {selectedMaterial && createPortal((
        <div className="pdf-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedMaterial(null)
        }}>
          <section className="pdf-modal" role="dialog" aria-modal="true" aria-labelledby="pdf-modal-title">
            <header className="pdf-modal__header">
              <div>
                <span className="section-kicker">MATERIAL AUXILIAR</span>
                <h2 id="pdf-modal-title">{selectedMaterial.title}</h2>
              </div>
              <button className="pdf-modal__close" type="button" aria-label="Fechar material" onClick={() => setSelectedMaterial(null)}><X size={20} /></button>
            </header>
            <div className="pdf-modal__viewer">
              <div className="pdf-modal__placeholder">
                <span className="pdf-modal__file">PDF</span>
                <strong>Seu material estará disponível aqui</strong>
                <p>O arquivo PDF será incorporado nesta área posteriormente.</p>
              </div>
            </div>
          </section>
        </div>
      ), document.body)}
    </main>
  )
}
