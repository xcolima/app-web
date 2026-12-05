import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, cancelOrder, confirmOrder, getOrder } from '@/api/client'
import type { Order, Session } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { clock, money } from '@/lib/format'
import { errorMessage, reasonMessage, SESSION_EXPIRED } from '@/lib/messages'

interface Props {
  session: Session
  storeId: number
  orderId: string
  onBack: () => void
  onLogout: (reason?: string) => void
}

function secondsLeft(order: Order | undefined, now: number) {
  if (!order?.expiresAt) return 0
  return Math.max(0, Math.ceil((Date.parse(order.expiresAt) - now) / 1000))
}

export function OrderPage({ session, storeId, orderId, onBack, onLogout }: Props) {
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
    <div className="mx-auto max-w-lg">
      <Button variant="link" className="px-0" onClick={onBack}>← Mis órdenes</Button>
      {!order && !error && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p role="alert" className="mb-3 text-destructive">{error}</p>}
      {order && (
        <Card>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{order.orderId}</h1>
              <StatusBadge status={order.status} />
            </div>
            <ul className="divide-y">
              {order.lines.map((line) => (
                <li key={line.productId} className="flex justify-between gap-3 py-2">
                  <span>{line.quantity} × {line.name ?? `Producto ${line.productId}`}</span>
                  {line.lineTotal !== null && <b>{money(line.lineTotal, order.currency)}</b>}
                </li>
              ))}
            </ul>
            {order.total !== null && (
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>{money(order.total, order.currency)}</span>
              </div>
            )}
            {order.status === 'PENDING' && <p>Estamos reservando el stock…</p>}
            {order.status === 'CREATED' && (
              <>
                <p className="text-center text-sm text-muted-foreground">Tiempo para pagar</p>
                <p role="timer" className="text-center text-4xl font-bold text-amber-700">{clock(left)}</p>
                <Button disabled={paying || cancelling || left === 0} onClick={() => void pay(order)}>
                  {paying ? 'Pagando…' : 'Pagar (simulado)'}
                </Button>
                {!asking && (
                  <Button variant="outline" disabled={paying || left === 0} onClick={() => setAsking(true)}>
                    Anular orden
                  </Button>
                )}
                {asking && (
                  <div className="flex flex-col gap-2 rounded-md border border-destructive p-3">
                    <p>¿Anular esta orden? Se liberará el stock y no podrás pagarla.</p>
                    <div className="flex gap-2">
                      <Button variant="destructive" disabled={cancelling} onClick={() => void cancel(order)}>
                        {cancelling ? 'Anulando…' : 'Sí, anular'}
                      </Button>
                      <Button variant="outline" disabled={cancelling} onClick={() => setAsking(false)}>Volver</Button>
                    </div>
                  </div>
                )}
              </>
            )}
            {order.status === 'CONFIRMED' && (
              <p className="text-green-700">
                Pago validado. Tu orden está confirmada{order.confirmation && ` (${order.confirmation.confirmationId})`}.
              </p>
            )}
            {order.status === 'CANCELLED' && (
              <p className="text-destructive">
                {order.cancellationReason === 'REQUESTED'
                  ? 'Anulaste esta orden y se liberó el stock.'
                  : reasonMessage('ORDER_EXPIRED')}
              </p>
            )}
            {order.status === 'REJECTED' && <p className="text-destructive">{reasonMessage(order.rejectionReason)}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
