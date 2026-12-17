import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock3, Play } from 'lucide-react'
import { exerciseCourses } from '../data/exerciseCourses'

export function ExerciseCoursePage() {
  const { slug } = useParams()
  const course = exerciseCourses.find((item) => item.slug === slug)
  const allLessons = useMemo(() => course?.modules.flatMap((module) => module.lessons) ?? [], [course])
  const [activeLessonId, setActiveLessonId] = useState(allLessons[0]?.id ?? '')

  useEffect(() => {
    setActiveLessonId(allLessons[0]?.id ?? '')
  }, [slug])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [slug])

  if (!course) {
    return (
      <main className="course-page course-page--not-found">
        <h1>Conteúdo não encontrado</h1>
        <p>Este conteúdo não está disponível.</p>
        <Link className="course-back-link" to="/paciente#exercicios-titulo"><ArrowLeft size={16} /> Voltar aos exercícios</Link>
      </main>
    )
  }

  const activeIndex = allLessons.findIndex((lesson) => lesson.id === activeLessonId)
  const activeLesson = allLessons[Math.max(0, activeIndex)]
  const selectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId)
  }
  const goToLesson = (direction: -1 | 1) => {
    const next = Math.min(allLessons.length - 1, Math.max(0, activeIndex + direction))
    const lesson = allLessons[next]
    selectLesson(lesson.id)
  }

  return (
    <main className="course-page">
      <div className="course-layout">
        <section className="course-main">
          <div className="course-player">
            <div className="course-player__visual">
              <iframe
                src="https://www.youtube.com/embed/RzdsqRHX8Ds"
                title={`Vídeo de exemplo: ${activeLesson.title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>

          <div className="course-lesson-heading">
            <div>
              <span className="section-kicker">{course.title} · {activeIndex + 1} DE {allLessons.length} AULAS</span>
              <h1>{activeLesson.title}</h1>
              <p>{activeLesson.description ?? 'A descrição deste vídeo poderá ser adicionada pelo profissional.'}</p>
            </div>
            <span className="course-lesson-duration"><Clock3 size={14} /> {activeLesson.duration}</span>
          </div>

          <div className="course-lesson-actions">
            <div className="course-prev-next">
              <button type="button" onClick={() => goToLesson(-1)} disabled={activeIndex <= 0}><ChevronLeft size={15} /> Anterior</button>
              <button type="button" onClick={() => goToLesson(1)} disabled={activeIndex >= allLessons.length - 1}>Próxima <ChevronRight size={15} /></button>
            </div>
          </div>
        </section>

        <aside className="course-sidebar">
          <div className="course-sidebar__header">
            <div>
              <h2>{course.title}</h2>
              <p>{allLessons.length} vídeos disponíveis</p>
            </div>
          </div>
          <div className="course-video-list">
            {course.modules.flatMap((module) => module.lessons).map((lesson, lessonIndex) => {
              const isActive = activeLesson.id === lesson.id
              return (
                <button className={isActive ? 'course-video-item is-active' : 'course-video-item'} type="button" key={lesson.id} onClick={() => {
                  selectLesson(lesson.id)
                }}>
                  <span className="course-video-item__thumb">
                    <img src="https://img.youtube.com/vi/RzdsqRHX8Ds/hqdefault.jpg" alt="" loading="lazy" />
                    <span className="course-video-item__thumb-play"><Play size={13} fill="currentColor" /></span>
                    <small>{String(lessonIndex + 1).padStart(2, '0')}</small>
                  </span>
                  <span className="course-video-item__content">
                    <strong>{lesson.title}</strong>
                    <small><Clock3 size={11} /> {lesson.duration}</small>
                  </span>
                  {isActive && <span className="course-video-item__active" />}
                </button>
              )
            })}
          </div>
        </aside>
      </div>
    </main>
  )
}
