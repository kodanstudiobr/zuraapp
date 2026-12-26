import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock3, Play } from 'lucide-react'
import { useExerciseLibrary } from '../lib/exerciseStore'

const fallbackVideoUrl = 'https://www.youtube.com/embed/RzdsqRHX8Ds'

function getVideoEmbedUrl(rawUrl?: string) {
  if (!rawUrl?.trim()) return fallbackVideoUrl
  try {
    const parsed = new URL(rawUrl.trim())
    const host = parsed.hostname.startsWith('www.') ? parsed.hostname.slice(4) : parsed.hostname
    if (host === 'youtu.be') return 'https://www.youtube.com/embed/' + parsed.pathname.slice(1)
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/embed/')) return parsed.toString()
      const videoId = parsed.searchParams.get('v')
      if (videoId) return 'https://www.youtube.com/embed/' + videoId
    }
    if (host === 'vimeo.com') {
      const videoId = parsed.pathname.split('/').filter(Boolean).pop()
      if (videoId && Number.isSafeInteger(Number(videoId))) return 'https://player.vimeo.com/video/' + videoId
    }
    return parsed.toString()
  } catch {
    return fallbackVideoUrl
  }
}

function getVideoThumbnailUrl(rawUrl?: string) {
  const fallbackId = 'RzdsqRHX8Ds'
  if (!rawUrl?.trim()) return 'https://img.youtube.com/vi/' + fallbackId + '/hqdefault.jpg'
  try {
    const parsed = new URL(rawUrl.trim())
    const host = parsed.hostname.startsWith('www.') ? parsed.hostname.slice(4) : parsed.hostname
    const videoId = host === 'youtu.be'
      ? parsed.pathname.split('/').filter(Boolean)[0]
      : (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com')
        ? parsed.searchParams.get('v') ?? parsed.pathname.split('/').filter(Boolean).pop()
        : null
    return videoId
      ? 'https://img.youtube.com/vi/' + videoId + '/hqdefault.jpg'
      : 'https://img.youtube.com/vi/' + fallbackId + '/hqdefault.jpg'
  } catch {
    return 'https://img.youtube.com/vi/' + fallbackId + '/hqdefault.jpg'
  }
}

export function ExerciseCoursePage() {
  const { slug } = useParams()
  const exerciseLibrary = useExerciseLibrary()
  const course = exerciseLibrary.find((item) => item.slug === slug)
  const allLessons = useMemo(() => course?.modules.flatMap((module) => module.lessons) ?? [], [course])
  const [activeLessonId, setActiveLessonId] = useState(allLessons[0]?.id ?? '')

  useEffect(() => {
    setActiveLessonId(allLessons[0]?.id ?? '')
  }, [slug])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [slug])

  const activeLesson = allLessons.find((lesson) => lesson.id === activeLessonId) ?? allLessons[0]
  const activeIndex = activeLesson ? allLessons.findIndex((lesson) => lesson.id === activeLesson.id) : -1
  if (!course || !activeLesson) {
    return (
      <main className="course-page course-page--not-found">
        <h1>Conteúdo não encontrado</h1>
        <p>Este conteúdo não está disponível.</p>
        <Link className="course-back-link" to="/paciente#exercicios-titulo"><ArrowLeft size={16} /> Voltar aos exercícios</Link>
      </main>
    )
  }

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
                src={getVideoEmbedUrl(activeLesson.url)}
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
                    <img src={getVideoThumbnailUrl(lesson.url)} alt="" loading="lazy" />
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
