import { ChevronRight, ClipboardList } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ApiError, listOrders } from '@/api/client'
import type { OrderPage, Session } from '@/api/types'
import { EmptyState, ErrorBanner, Loading } from '@/components/Feedback'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { StatusBadge } from '@/components/StatusBadge'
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
      <PageHeader title="Mis órdenes" detail={orders && `${orders.totalItems} en total`} />
      {error && <ErrorBanner message={error} onRetry={() => setAttempt(attempt + 1)} />}
      {!error && !orders && <div className="flex flex-col gap-3"><Loading count={4} className="h-20" /></div>}
      {orders?.totalItems === 0 && <EmptyState icon={ClipboardList} title="Esta ferretería todavía no tiene órdenes." />}
      {orders && orders.items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {orders.items.map((order) => (
            <li key={order.orderId}>
              <button
                type="button"
                onClick={() => onOpen(order.orderId)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-card p-4 text-left ring-brand/40 hover:ring-2"
              >
                <span className="mr-auto">
                  <span className="block font-medium">{order.orderId}</span>
                  <span className="block text-sm text-muted-foreground">
                    {dateTime(order.createdAt)} · {order.lines.length} {order.lines.length === 1 ? 'producto' : 'productos'}
                  </span>
                </span>
                <StatusBadge status={order.status} />
                <span className="ml-auto w-28 text-right text-lg font-semibold sm:ml-0">
                  {order.total === null ? '—' : money(order.total, order.currency)}
                </span>
                <span className="flex w-16 items-center justify-end gap-1 text-sm font-medium text-brand">
                  {order.status === 'CREATED' ? 'Pagar' : 'Ver'}<ChevronRight className="size-4" aria-hidden />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {orders && <Pagination page={orders.page} totalPages={orders.totalPages} onPage={setPage} />}
    </>
  )
}
