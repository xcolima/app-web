import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ApiError, listNotifications, markAllRead, markRead } from '@/api/client'
import type { Notification, NotificationPage, Session } from '@/api/types'
import { EmptyState, ErrorBanner, Loading } from '@/components/Feedback'
import { notificationLooks } from '@/components/notificationLooks'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { dateTime } from '@/lib/format'
import { errorMessage, SESSION_EXPIRED } from '@/lib/messages'


interface Props {
  session: Session
  storeId: number
  // A change in the count means the list changed too
  unread: number
  onRead: () => void
  onOpen: (orderId: string) => void
  onLogout: (reason?: string) => void
}

export function NotificationsPage({ session, storeId, unread, onRead, onOpen, onLogout }: Props) {
  const { accessToken } = session
  const [page, setPage] = useState(0)
  const [list, setList] = useState<NotificationPage>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [marking, setMarking] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    listNotifications(accessToken, storeId, page, controller.signal)
      .then((next) => {
        setList(next)
        setError('')
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setError(errorMessage(failure, 'No se pudieron cargar los avisos.'))
      })
    return () => controller.abort()
  }, [accessToken, storeId, page, unread, attempt, onLogout])

  function failed(failure: unknown) {
    if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
    else setError(errorMessage(failure, 'No se pudo marcar como leído.'))
  }

  // Opening the order does not wait for the read mark
  function open(notification: Notification) {
    if (!notification.read) void markRead(accessToken, storeId, notification.id).then(onRead, failed)
    onOpen(notification.orderId)
  }

  async function readAll() {
    setMarking(true)
    try {
      await markAllRead(accessToken, storeId)
      setAttempt((current) => current + 1)
      onRead()
    } catch (failure) {
      failed(failure)
    }
    setMarking(false)
  }

  return (
    <div>
      <PageHeader title="Avisos" detail={list && (list.unread ? `${list.unread} sin leer` : 'Todo leído')}>
        {list && list.unread > 0 && (
          <Button variant="outline" size="sm" disabled={marking} onClick={() => void readAll()}>
            Marcar todos como leídos
          </Button>
        )}
      </PageHeader>
      {error && <ErrorBanner message={error} onRetry={() => setAttempt(attempt + 1)} />}
      {!error && !list && <div className="flex flex-col gap-3"><Loading count={4} className="h-20" /></div>}
      {list?.totalItems === 0 && <EmptyState icon={Bell} title="Esta ferretería todavía no tiene avisos." />}
      {list && list.items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {list.items.map((notification) => {
            const { icon: Icon, color } = notificationLooks[notification.type]
            return (
              <li key={notification.id} className={`flex flex-wrap items-center gap-3 rounded-xl p-4 ${notification.read ? 'bg-card' : 'bg-brand-soft'}`}>
                <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full ${color}`}>
                  <Icon className="size-5" />
                </span>
                <div className="mr-auto min-w-0 flex-1">
                  <p className={notification.read ? 'font-medium' : 'font-semibold'}>
                    {notification.title}
                    {!notification.read && <span className="sr-only"> (sin leer)</span>}
                  </p>
                  <p className="text-sm">{notification.message}</p>
                  <p className="text-xs text-muted-foreground">{dateTime(notification.createdAt)}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => open(notification)}>Ver orden</Button>
              </li>
            )
          })}
        </ul>
      )}
      {list && <Pagination page={list.page} totalPages={list.totalPages} onPage={setPage} />}
    </div>
  )
}
