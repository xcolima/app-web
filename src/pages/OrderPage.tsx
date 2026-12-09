import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, cancelOrder, confirmOrder, getOrder } from '@/api/client'
import type { Order, Session } from '@/api/types'
import { BackButton } from '@/components/BackButton'
import { ErrorBanner, Loading } from '@/components/Feedback'
import { OrderProgress } from '@/components/OrderProgress'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { clock, dateTime, money } from '@/lib/format'
import { errorMessage, reasonMessage, SESSION_EXPIRED } from '@/lib/messages'

interface Props {
  session: Session
  storeId: number
  orderId: string
  backLabel: string
  onBack: () => void
  onLogout: (reason?: string) => void
}

function secondsLeft(order: Order | undefined, now: number) {
  if (!order?.expiresAt) return 0
  return Math.max(0, Math.ceil((Date.parse(order.expiresAt) - now) / 1000))
}

export function OrderPage({ session, storeId, orderId, backLabel, onBack, onLogout }: Props) {
  const { accessToken } = session
  const [order, setOrder] = useState<Order>()
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)
  const [asking, setAsking] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [now, setNow] = useState(Date.now)
  // Kept after an unclear answer, so retrying cannot pay twice
  const paymentKey = useRef<string>(undefined)
  const cancellationKey = useRef<string>(undefined)

  const refresh = useCallback((signal?: AbortSignal) => {
    return getOrder(accessToken, storeId, orderId, signal)
      .then(setOrder)
      .catch((failure: unknown) => {
        if (signal?.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setError(errorMessage(failure, 'No se pudo cargar la orden.'))
      })
  }, [accessToken, storeId, orderId, onLogout])

  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    return () => controller.abort()
  }, [refresh])

  const left = secondsLeft(order, now)
  // The server decides the state; poll while it is about to change
  const waiting = order?.status === 'PENDING' || (order?.status === 'CREATED' && left === 0)

  useEffect(() => {
    if (order?.status !== 'CREATED') return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [order?.status])

  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => void refresh(), 3000)
    return () => clearInterval(timer)
  }, [waiting, refresh])

  async function pay(current: Order) {
    paymentKey.current ??= crypto.randomUUID()
    setPaying(true)
    setError('')
    try {
      const result = await confirmOrder(accessToken, current, paymentKey.current)
      paymentKey.current = undefined
      setOrder(result.order)
    } catch (failure) {
      const status = failure instanceof ApiError ? failure.status : 0
      if (status === 401) onLogout(SESSION_EXPIRED)
      else if (status === 409) {
        paymentKey.current = undefined
        setError(reasonMessage((failure as ApiError).reason))
        await refresh()
      } else setError('No sabemos si el pago se registró. Reintenta; no se cobrará dos veces.')
    }
    setPaying(false)
  }

  async function cancel(current: Order) {
    cancellationKey.current ??= crypto.randomUUID()
    setCancelling(true)
    setError('')
    try {
      setOrder(await cancelOrder(accessToken, current, cancellationKey.current))
      cancellationKey.current = undefined
      setAsking(false)
    } catch (failure) {
      const status = failure instanceof ApiError ? failure.status : 0
      if (status === 401) onLogout(SESSION_EXPIRED)
      else if (status === 409) {
        cancellationKey.current = undefined
        setAsking(false)
        setError(reasonMessage((failure as ApiError).reason))
        await refresh()
      } else setError('No sabemos si la orden se anuló. Reintenta.')
    }
    setCancelling(false)
  }

  return (
    <>
      <BackButton label={backLabel} onClick={onBack} />
      {!order && !error && <Loading count={1} className="h-72" />}
      {error && <ErrorBanner message={error} />}
      {order && (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">{order.orderId}</h1>
            <StatusBadge status={order.status} />
            <p className="w-full text-sm text-muted-foreground">Creada el {dateTime(order.createdAt)}</p>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
            <section className="rounded-xl bg-card py-1">
              <h2 className="px-5 pt-3 pb-1 font-semibold">Productos</h2>
              <ul className="px-5">
                {order.lines.map((line) => (
                  <li key={line.productId} className="flex justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium">{line.name ?? `Producto ${line.productId}`}</p>
                      <p className="text-sm text-muted-foreground">
                        {line.quantity} × {line.unitPrice !== null ? money(line.unitPrice, order.currency) : 'precio pendiente'}
                      </p>
                    </div>
                    {line.lineTotal !== null && <span className="font-semibold">{money(line.lineTotal, order.currency)}</span>}
                  </li>
                ))}
              </ul>
              {order.total !== null && (
                <p className="flex items-baseline justify-between px-5 py-4">
                  <span className="font-semibold">Total</span>
                  <span className="text-2xl font-semibold">{money(order.total, order.currency)}</span>
                </p>
              )}
            </section>
            <aside className="order-first flex flex-col gap-4 rounded-xl bg-card p-5 lg:order-none">
              <OrderProgress status={order.status} />
              {order.status === 'PENDING' && <p>Estamos reservando el stock…</p>}
              {order.status === 'CREATED' && (
                <>
                  <div className="rounded-lg bg-warning/10 py-4 text-center">
                    <p className="text-sm text-warning">Tiempo para pagar</p>
                    <p role="timer" className="text-4xl font-semibold tracking-tight text-warning tabular-nums">{clock(left)}</p>
                  </div>
                  <Button size="lg" disabled={paying || cancelling || left === 0} onClick={() => void pay(order)}>
                    {paying ? 'Pagando…' : 'Pagar (simulado)'}
                  </Button>
                  {!asking && (
                    <Button variant="ghost" className="text-destructive hover:text-destructive" disabled={paying || left === 0} onClick={() => setAsking(true)}>
                      Anular orden
                    </Button>
                  )}
                  {asking && (
                    <div className="flex flex-col gap-3 rounded-lg bg-destructive/10 p-3 text-sm">
                      <p>¿Anular esta orden? Se liberará el stock y no podrás pagarla.</p>
                      <div className="flex gap-2">
                        <Button variant="destructive" size="sm" disabled={cancelling} onClick={() => void cancel(order)}>
                          {cancelling ? 'Anulando…' : 'Sí, anular'}
                        </Button>
                        <Button variant="outline" size="sm" disabled={cancelling} onClick={() => setAsking(false)}>Volver</Button>
                      </div>
                    </div>
                  )}
                </>
              )}
              {order.status === 'CONFIRMED' && (
                <p className="text-success">
                  Pago validado. Tu orden está confirmada{order.confirmation && ` (${order.confirmation.confirmationId})`}.
                </p>
              )}
              {order.status === 'CANCELLED' && (
                <p className="text-muted-foreground">
                  {order.cancellationReason === 'REQUESTED'
                    ? 'Anulaste esta orden y se liberó el stock.'
                    : reasonMessage('ORDER_EXPIRED')}
                </p>
              )}
              {order.status === 'REJECTED' && <p className="text-destructive">{reasonMessage(order.rejectionReason)}</p>}
            </aside>
          </div>
        </>
      )}
    </>
  )
}
