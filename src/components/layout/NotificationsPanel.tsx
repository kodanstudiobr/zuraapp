import { useEffect, useState } from 'react'
import { Bell, CheckCheck, X, CalendarDays, FileText, Info } from 'lucide-react'

type NotificationItem = {
  id: number
  title: string
  message: string
  time: string
  icon: 'calendar' | 'document' | 'info'
  unread: boolean
}

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: 'Bem-vinda ao Zura!',
    message: 'Seu espaço de acompanhamento está pronto para você.',
    time: 'Agora',
    icon: 'info',
    unread: true,
  },
  {
    id: 2,
    title: 'Novo material disponível',
    message: 'Há um novo conteúdo adicionado à sua área de materiais.',
    time: 'Hoje',
    icon: 'document',
    unread: true,
  },
  {
    id: 3,
    title: 'Lembrete de acompanhamento',
    message: 'Confira as orientações e atividades da semana.',
    time: 'Ontem',
    icon: 'calendar',
    unread: false,
  },
]

const notificationIcons = {
  calendar: CalendarDays,
  document: FileText,
  info: Info,
}

export function NotificationsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState(initialNotifications)
  const unreadCount = notifications.filter((item) => item.unread).length

  useEffect(() => {
    if (!isOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const markAllAsRead = () => {
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })))
  }

  return (
    <>
      <button
        className="icon-button notifications-trigger"
        type="button"
        aria-label={`Notificações${unreadCount ? `, ${unreadCount} não lidas` : ''}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Bell size={19} />
        {unreadCount > 0 && <span className="notification-indicator" />}
      </button>

      {isOpen && (
        <div className="notifications-layer" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <aside className="notifications-drawer" role="dialog" aria-modal="true" aria-labelledby="notifications-title">
            <header className="notifications-drawer__header">
              <div>
                <span className="notifications-drawer__eyebrow">CENTRAL DO ZURA</span>
                <h2 id="notifications-title">Notificações</h2>
                <p>{unreadCount ? `Você tem ${unreadCount} novidades` : 'Você está em dia por aqui.'}</p>
              </div>
              <button className="notifications-drawer__close" type="button" aria-label="Fechar notificações" onClick={() => setIsOpen(false)}>
                <X size={19} />
              </button>
            </header>

            <div className="notifications-drawer__toolbar">
              <span>Recentes</span>
              {unreadCount > 0 && (
                <button type="button" onClick={markAllAsRead}>
                  <CheckCheck size={14} /> Marcar todas como lidas
                </button>
              )}
            </div>

            <div className="notifications-list">
              {notifications.map((item) => {
                const Icon = notificationIcons[item.icon]
                return (
                  <article className={`notification-card${item.unread ? ' is-unread' : ''}`} key={item.id}>
                    <span className="notification-card__icon"><Icon size={18} /></span>
                    <div className="notification-card__content">
                      <div className="notification-card__title-row">
                        <h3>{item.title}</h3>
                        {item.unread && <span className="notification-card__dot" />}
                      </div>
                      <p>{item.message}</p>
                      <time>{item.time}</time>
                    </div>
                  </article>
                )
              })}
            </div>
            <footer className="notifications-drawer__footer">As notificações importantes aparecem aqui.</footer>
          </aside>
        </div>
      )}
    </>
  )
}
