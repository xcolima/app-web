import { useEffect, useState } from 'react'
import { ApiError, listNotifications, markAllRead, markRead } from '@/api/client'
import type { Notification, NotificationPage, Session } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Avisos</h1>
        {list && list.unread > 0 && (
          <Button variant="outline" size="sm" disabled={marking} onClick={() => void readAll()}>
            Marcar todos como leídos
          </Button>
        )}
      </div>
      {error && (
        <div role="alert" className="mb-3 flex items-center gap-3 text-destructive">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={() => setAttempt(attempt + 1)}>Reintentar</Button>
        </div>
      )}
      {!error && !list && <p className="text-muted-foreground">Cargando…</p>}
      {list?.totalItems === 0 && <p>Esta ferretería todavía no tiene avisos.</p>}
      {list && list.items.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {list.items.map((notification) => (
                <li key={notification.id} className="flex flex-wrap items-center gap-3 py-2">
                  <span
                    aria-hidden
                    className={`size-2 rounded-full ${notification.read ? 'bg-transparent' : 'bg-primary'}`}
                  />
                  <div className="mr-auto min-w-0 flex-1">
                    <p className={notification.read ? 'text-muted-foreground' : 'font-semibold'}>
                      {notification.title}
                      {!notification.read && <span className="sr-only"> (sin leer)</span>}
                    </p>
                    <p className="text-sm">{notification.message}</p>
                    <p className="text-sm text-muted-foreground">{dateTime(notification.createdAt)}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => open(notification)}>Ver orden</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {list && list.totalPages > 1 && (
        <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span className="text-sm">Página {page + 1} de {list.totalPages}</span>
          <Button variant="outline" disabled={page + 1 >= list.totalPages} onClick={() => setPage(page + 1)}>Siguiente</Button>
        </nav>
      )}
    </>
  )
}
