import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, Play, Video } from 'lucide-react'
import { exerciseCourses } from '../data/exerciseCourses'

export function ExerciseCoursePage() {
  const { slug } = useParams()
  const course = exerciseCourses.find((item) => item.slug === slug)
  const allLessons = useMemo(() => course?.modules.flatMap((module) => module.lessons) ?? [], [course])
  const [activeLessonId, setActiveLessonId] = useState(allLessons[0]?.id ?? '')
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [openModules, setOpenModules] = useState<string[]>(course ? [course.modules[0].id] : [])

  useEffect(() => {
    setActiveLessonId(allLessons[0]?.id ?? '')
    setCompletedLessons([])
    setOpenModules(course ? [course.modules[0].id] : [])
  }, [slug])

  if (!course) {
    return (
      <main className="course-page course-page--not-found">
        <h1>Conteúdo não encontrado</h1>
        <p>Este conteúdo não está disponível.</p>
        <Link className="course-back-link" to="/#exercicios-titulo"><ArrowLeft size={16} /> Voltar aos exercícios</Link>
      </main>
    )
  }

  const activeIndex = allLessons.findIndex((lesson) => lesson.id === activeLessonId)
  const activeLesson = allLessons[Math.max(0, activeIndex)]
  const progress = allLessons.length ? Math.round((completedLessons.length / allLessons.length) * 100) : 0
  const toggleModule = (moduleId: string) => setOpenModules((current) => current.includes(moduleId) ? current.filter((id) => id !== moduleId) : [...current, moduleId])
  const toggleCompleted = () => setCompletedLessons((current) => current.includes(activeLesson.id) ? current.filter((id) => id !== activeLesson.id) : [...current, activeLesson.id])
  const selectLesson = (lessonId: string, moduleId: string) => {
    setActiveLessonId(lessonId)
    setOpenModules((current) => current.includes(moduleId) ? current : [...current, moduleId])
  }
  const goToLesson = (direction: -1 | 1) => {
    const next = Math.min(allLessons.length - 1, Math.max(0, activeIndex + direction))
    const lesson = allLessons[next]
    const module = course.modules.find((item) => item.lessons.some((entry) => entry.id === lesson.id))
    if (module) selectLesson(lesson.id, module.id)
  }

  return (
    <main className="course-page">
      <div className="course-topline">
        <Link className="course-back-link" to="/#exercicios-titulo"><ArrowLeft size={16} /> Todos os exercícios</Link>
        <span className="course-topline__brand">ZURA <span>•</span> ÁREA DE CONTEÚDO</span>
      </div>

      <div className="course-layout">
        <section className="course-main">
          <div className="course-player">
            <div className="course-player__visual">
              <div className="course-player__visual-content">
                <span className="course-player__eyebrow"><Video size={14} /> {course.category}</span>
                <span className="course-player__play"><Play size={25} fill="currentColor" /></span>
                <strong>Vídeo da aula</strong>
                <p>O profissional poderá adicionar o vídeo desta atividade aqui.</p>
              </div>
            </div>
          </div>

          <div className="course-breadcrumb"><span>Início</span><ChevronRight size={13} /><span>Exercícios</span><ChevronRight size={13} /><strong>{course.title}</strong></div>
          <div className="course-lesson-heading">
            <div>
              <span className="section-kicker">{course.category} · {activeIndex + 1} DE {allLessons.length} AULAS</span>
              <h1>{activeLesson.title}</h1>
              <p>{course.description}</p>
            </div>
            <span className="course-lesson-duration"><Clock3 size={14} /> {activeLesson.duration}</span>
          </div>

          <div className="course-lesson-actions">
            <button className={completedLessons.includes(activeLesson.id) ? 'course-complete-button is-complete' : 'course-complete-button'} type="button" onClick={toggleCompleted}>
              {completedLessons.includes(activeLesson.id) ? <Check size={15} /> : <Circle size={15} />}
              {completedLessons.includes(activeLesson.id) ? 'Concluída' : 'Marcar como concluída'}
            </button>
            <div className="course-prev-next">
              <button type="button" onClick={() => goToLesson(-1)} disabled={activeIndex <= 0}><ChevronLeft size={15} /> Anterior</button>
              <button type="button" onClick={() => goToLesson(1)} disabled={activeIndex >= allLessons.length - 1}>Próxima <ChevronRight size={15} /></button>
            </div>
          </div>
        </section>

        <aside className="course-sidebar">
          <div className="course-sidebar__header">
            <div>
              <span className="section-kicker">SUA TRILHA DE APRENDIZADO</span>
              <h2>{course.title}</h2>
              <p>{allLessons.length} aulas · {progress}% concluído</p>
            </div>
            <span className="course-sidebar__progress-label">{progress}%</span>
          </div>
          <div className="course-progress"><span style={{ width: progress + '%' }} /></div>
          <div className="course-modules">
            {course.modules.map((module, moduleIndex) => {
              const isOpen = openModules.includes(module.id)
              const moduleCompleted = module.lessons.every((lesson) => completedLessons.includes(lesson.id))
              return (
                <section className={isOpen ? 'course-module is-open' : 'course-module'} key={module.id}>
                  <button className="course-module__toggle" type="button" aria-expanded={isOpen} onClick={() => toggleModule(module.id)}>
                    <span className={moduleCompleted ? 'course-module__status is-complete' : 'course-module__status'}>{moduleCompleted ? <Check size={13} /> : <Circle size={15} />}</span>
                    <span className="course-module__summary"><strong>Módulo {String(moduleIndex + 1).padStart(2, '0')}: {module.title.replace(/^Módulo \d+: /, '')}</strong><small>{module.lessons.length} aulas</small></span>
                    <ChevronDown className={isOpen ? 'course-module__chevron is-open' : 'course-module__chevron'} size={16} />
                  </button>
                  {isOpen && (
                    <div className="course-module__lessons">
                      {module.lessons.map((lesson) => {
                        const isActive = activeLesson.id === lesson.id
                        const isDone = completedLessons.includes(lesson.id)
                        return (
                          <button className={isActive ? 'course-lesson is-active' : 'course-lesson'} type="button" key={lesson.id} onClick={() => selectLesson(lesson.id, module.id)}>
                            <span className={isDone ? 'course-lesson__status is-done' : 'course-lesson__status'}>{isDone ? <CheckCircle2 size={14} /> : <Circle size={13} />}</span>
                            <span className="course-lesson__text"><strong>{lesson.title}</strong><small><Play size={10} /> {lesson.duration}</small></span>
                            {isActive && <span className="course-lesson__active-dot" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </aside>
      </div>
    </main>
  )
}
