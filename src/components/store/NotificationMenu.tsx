import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ApiError, listNotifications, markRead } from '@/api/client'
import type { Notification } from '@/api/types'
import { Dropdown } from '@/components/Dropdown'
import { notificationLooks } from '@/components/notificationLooks'
import { dateTime } from '@/lib/format'
import { SESSION_EXPIRED } from '@/lib/messages'

const LATEST = 5

interface Props {
  token: string
  storeId: number
  unread: number
  disabled: boolean
  onRead: () => void
  onOrder: (orderId: string) => void
  onAll: () => void
  onLogout: (reason?: string) => void
}

// Loads each time the panel opens, so it is never stale
function Latest({ token, storeId, onRead, onOrder, onAll, onLogout, close }: Props & { close: () => void }) {
  const [items, setItems] = useState<Notification[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    listNotifications(token, storeId, 0, controller.signal)
      .then((page) => setItems(page.items.slice(0, LATEST)))
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setFailed(true)
      })
    return () => controller.abort()
  }, [token, storeId, onLogout])

  function open(notification: Notification) {
    close()
    // Opening the order does not wait for the read mark; a failed mark stays unread
    if (!notification.read) void markRead(token, storeId, notification.id).then(onRead, () => {})
    onOrder(notification.orderId)
  }

  return (
    <>
      <p className="px-3 pb-2 font-semibold">Avisos</p>
      {failed && <p role="alert" className="px-3 py-4 text-sm text-destructive">No se pudieron cargar los avisos.</p>}
      {!failed && !items && <p role="status" className="px-3 py-4 text-sm text-muted-foreground">Cargando…</p>}
      {items?.length === 0 && <p className="px-3 py-4 text-sm text-muted-foreground">Todavía no hay avisos.</p>}
      <ul className="max-h-[60vh] overflow-y-auto">
        {items?.map((notification) => {
          const { icon: Icon, color } = notificationLooks[notification.type]
          return (
            <li key={notification.id}>
              <button type="button" onClick={() => open(notification)} className="flex w-full gap-3 rounded-lg px-3 py-2 text-left hover:bg-muted">
                <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full ${color}`}>
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${notification.read ? 'font-medium' : 'font-semibold'}`}>{notification.title}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">{notification.message}</span>
                  <span className="block text-xs text-muted-foreground">{dateTime(notification.createdAt)}</span>
                </span>
                {!notification.read && (
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand">
                    <span className="sr-only">Sin leer</span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" onClick={() => { close(); onAll() }} className="mt-2 h-10 w-full rounded-full bg-muted text-sm font-semibold hover:bg-foreground/10">
        Ver todos
      </button>
    </>
  )
}

export function NotificationMenu(props: Props) {
  const { unread, disabled } = props
  return (
    <Dropdown
      label={unread ? `Avisos: ${unread} sin leer` : 'Avisos'}
      align="right"
      panelClass="sm:w-96"
      disabled={disabled}
      triggerClass="relative grid size-11 shrink-0 place-items-center rounded-full bg-card hover:bg-card/60 disabled:opacity-50"
      trigger={
        <>
          <Bell className="size-5" aria-hidden />
          {unread > 0 && (
            <span aria-hidden className="absolute top-0 right-0 min-w-5 rounded-full bg-destructive px-1 text-xs leading-5 font-semibold text-card">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </>
      }
    >
      {(close) => <Latest {...props} close={close} />}
    </Dropdown>
  )
}
