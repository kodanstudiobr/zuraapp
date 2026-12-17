import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Bell, ArrowLeft, CalendarDays, FileText, Info, BookOpen, Activity, Check } from 'lucide-react'

type NotificationItem = {
  id: number
  title: string
  message: string
  time: string
  icon: 'calendar' | 'document' | 'info' | 'book' | 'exercise'
  unread: boolean
  to: string
}

const initialNotifications: NotificationItem[] = [
  { id: 1, title: 'Bem-vinda ao Zura!', message: 'Seu espaço de acompanhamento está pronto para você.', time: 'Agora', icon: 'info', unread: true, to: '/paciente' },
  { id: 2, title: 'Novo material disponível', message: 'Há um novo conteúdo adicionado à sua área de materiais.', time: 'Hoje', icon: 'document', unread: true, to: '/paciente#materiais' },
  { id: 3, title: 'Lembrete de acompanhamento', message: 'Confira as orientações e atividades da semana.', time: 'Ontem', icon: 'calendar', unread: false, to: '/paciente' },
]

const professionalNotifications: NotificationItem[] = [
  { id: 1, title: 'Novo documento recebido', message: 'Um comunicado administrativo foi disponibilizado para você.', time: 'Agora', icon: 'document', unread: true, to: '/profissional/documentos' },
  { id: 2, title: 'Novo material de apoio', message: 'Confira o guia de orientações para famílias.', time: 'Hoje', icon: 'book', unread: true, to: '/profissional/materiais' },
  { id: 3, title: 'Biblioteca atualizada', message: 'Novos conteúdos estão disponíveis para consulta.', time: 'Ontem', icon: 'exercise', unread: false, to: '/profissional/exercicios' },
  { id: 4, title: 'Organize seus pacientes', message: 'Acesse sua carteira e atualize os acompanhamentos.', time: 'Esta semana', icon: 'calendar', unread: false, to: '/profissional/pacientes' },
]

const notificationIcons = {
  calendar: CalendarDays,
  document: FileText,
  info: Info,
  book: BookOpen,
  exercise: Activity,
}

export function NotificationsPanel({ triggerClassName = '', role = 'patient' }: { triggerClassName?: string; role?: 'patient' | 'professional' }) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(role === 'professional' ? professionalNotifications : initialNotifications)
  const navigate = useNavigate()
  const unreadCount = notifications.filter((item) => item.unread).length

  const markAsRead = (id: number) => {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, unread: false } : item))
  }
  const openNotification = (item: NotificationItem) => {
    markAsRead(item.id)
    setIsOpen(false)
    navigate(item.to)
  }

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  return (
    <>
      <button
        className={'icon-button notifications-trigger ' + triggerClassName}
        type="button"
        aria-label={'Notificações' + (unreadCount ? ', ' + unreadCount + ' não lidas' : '')}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Bell size={19} />
        {unreadCount > 0 && <span className="notification-indicator" />}
      </button>

      {isOpen && createPortal(
        <div className="notifications-layer" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <aside className="notifications-drawer" role="dialog" aria-modal="true" aria-labelledby="notifications-title">
            <header className="notifications-drawer__header">
              <button className="notifications-drawer__back" type="button" aria-label="Voltar" onClick={() => setIsOpen(false)}>
                <ArrowLeft size={22} />
              </button>
              <div className="notifications-drawer__heading">
                <h2 id="notifications-title">Notificações</h2>
                <p>{unreadCount ? 'Você tem ' + unreadCount + ' novidades' : 'Você está em dia por aqui.'}</p>
              </div>
              <span aria-hidden="true" />
            </header>

            <div className="notifications-list">
              {notifications.map((item) => {
                const Icon = notificationIcons[item.icon]
                return (
                  <article className={'notification-card' + (item.unread ? ' is-unread' : '')} key={item.id}>
                    <span className="notification-card__icon"><Icon size={18} /></span>
                    <div className="notification-card__content">
                      <div className="notification-card__title-row">
                        <h3>{item.title}</h3>
                        {item.unread && <span className="notification-card__dot" />}
                      </div>
                      <p>{item.message}</p>
                      <time>{item.time}</time>
                      <div className="notification-card__actions">
                        <button type="button" onClick={() => openNotification(item)}>Abrir</button>
                        {item.unread && <button type="button" onClick={() => markAsRead(item.id)}><Check size={12} /> Marcar como lida</button>}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            <footer className="notifications-drawer__footer">As notificações importantes aparecem aqui.</footer>
          </aside>
        </div>,
        document.body,
      )}
    </>
  )
}
