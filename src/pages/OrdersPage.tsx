import { useEffect, useState } from 'react'
import { ApiError, listOrders } from '@/api/client'
import type { OrderPage, Session } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { dateTime, money } from '@/lib/format'
import { errorMessage, SESSION_EXPIRED } from '@/lib/messages'

interface Props {
  session: Session
  storeId: number
  onOpen: (orderId: string) => void
  onLogout: (reason?: string) => void
}

export function OrdersPage({ session, storeId, onOpen, onLogout }: Props) {
  const { accessToken } = session
  const [page, setPage] = useState(0)
  const [orders, setOrders] = useState<OrderPage>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setOrders(undefined)
    setError('')
    listOrders(accessToken, storeId, page, controller.signal)
      .then(setOrders)
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setError(errorMessage(failure, 'No se pudieron cargar las órdenes.'))
      })
    return () => controller.abort()
  }, [accessToken, storeId, page, attempt, onLogout])

  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">Mis órdenes</h1>
      {error && (
        <div role="alert" className="flex items-center gap-3 text-destructive">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={() => setAttempt(attempt + 1)}>Reintentar</Button>
        </div>
      )}
      {!error && !orders && <p className="text-muted-foreground">Cargando…</p>}
      {orders?.totalItems === 0 && <p>Esta ferretería todavía no tiene órdenes.</p>}
      {orders && orders.items.length > 0 && (
        <Card>
          <CardContent>
            <ul className="divide-y">
              {orders.items.map((order) => (
                <li key={order.orderId} className="flex flex-wrap items-center gap-3 py-2">
                  <div className="mr-auto">
                    <p className="font-semibold">{order.orderId}</p>
                    <p className="text-sm text-muted-foreground">{dateTime(order.createdAt)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                  <span className="w-28 text-right font-bold">
                    {order.total === null ? '—' : money(order.total, order.currency)}
                  </span>
                  <Button
                    variant={order.status === 'CREATED' ? 'default' : 'outline'}
                    size="sm"
                    className="w-16"
                    onClick={() => onOpen(order.orderId)}
                  >
                    {order.status === 'CREATED' ? 'Pagar' : 'Ver'}
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {orders && orders.totalPages > 1 && (
        <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span className="text-sm">Página {page + 1} de {orders.totalPages}</span>
          <Button variant="outline" disabled={page + 1 >= orders.totalPages} onClick={() => setPage(page + 1)}>Siguiente</Button>
        </nav>
      )}
    </>
  )
}
