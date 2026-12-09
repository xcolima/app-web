import { Clock, ShoppingCart, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ApiError, createOrder } from '@/api/client'
import type { Order, Session } from '@/api/types'
import type { Cart } from '@/cart'
import { EmptyState, ErrorBanner } from '@/components/Feedback'
import { PageHeader } from '@/components/PageHeader'
import { QuantityStepper } from '@/components/QuantityStepper'
import { Button } from '@/components/ui/button'
import { money } from '@/lib/format'
import { errorMessage, reasonMessage, SESSION_EXPIRED } from '@/lib/messages'

interface Props {
  session: Session
  storeId: number
  cart: Cart
  onQuantity: (productId: number, quantity: number) => void
  onRemove: (productId: number) => void
  onKey: (key?: string) => void
  onCreated: (order: Order) => void
  onSending: (sending: boolean) => void
  onBrowse: () => void
  onLogout: (reason?: string) => void
}

export function CartPage(props: Props) {
  const { session, storeId, cart, onKey, onCreated, onSending, onLogout } = props
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const total = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

  async function submit() {
    const key = cart.key ?? crypto.randomUUID()
    onKey(key)
    setSending(true)
    onSending(true)
    setError('')
    try {
      const order = await createOrder(session.accessToken, {
        storeId,
        lines: cart.lines.map(({ productId, quantity }) => ({ productId, quantity })),
      }, key)
      onSending(false)
      onCreated(order)
      return
    } catch (failure) {
      const status = failure instanceof ApiError ? failure.status : 0
      if (status === 401) onLogout(SESSION_EXPIRED)
      else if (status === 409) {
        onKey(undefined)
        setError(reasonMessage((failure as ApiError).reason))
      } else if (status === 400 || status === 403) {
        onKey(undefined)
        setError(errorMessage(failure, 'Revisa las cantidades del carrito.'))
      } else {
        // Without a clear answer the key is kept, so retrying cannot duplicate the order
        setError('No sabemos si la orden se creó. Reintenta sin cambiar el carrito o revisa Mis órdenes.')
      }
    }
    setSending(false)
    onSending(false)
  }

  return (
    <>
      <PageHeader title="Carrito" />
      {cart.lines.length === 0 && (
        <EmptyState icon={ShoppingCart} title="Tu carrito está vacío.">
          <Button onClick={props.onBrowse}>Ir al catálogo</Button>
        </EmptyState>
      )}
      {cart.lines.length > 0 && (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <ul className="flex flex-col gap-3">
            {cart.lines.map((line) => (
              <li key={line.productId} className="flex flex-wrap items-center gap-3 rounded-xl bg-card p-4">
                <div className="mr-auto w-full sm:w-auto sm:flex-1">
                  <p className="font-medium">{line.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {money(line.price)} · {line.unit} · mínimo {line.minQuantity}
                  </p>
                </div>
                <QuantityStepper
                  // A new key resets the field when the quantity is corrected
                  key={line.quantity}
                  label={line.name}
                  className="w-32"
                  min={line.minQuantity}
                  max={line.availableStock}
                  defaultValue={line.quantity}
                  disabled={sending}
                  onStep={(delta) => props.onQuantity(line.productId, Math.max(line.minQuantity, line.quantity + delta))}
                  onBlur={(e) => {
                    const next = Number(e.target.value)
                    if (next === line.quantity) return
                    props.onQuantity(line.productId, next)
                    e.target.value = String(line.quantity)
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                />
                <span className="ml-auto w-28 text-right font-semibold">{money(line.price * line.quantity)}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Quitar ${line.name}`}
                  title="Quitar"
                  disabled={sending}
                  onClick={() => props.onRemove(line.productId)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          <aside className="flex flex-col gap-4 rounded-xl bg-card p-5 lg:sticky lg:top-24">
            <h2 className="font-semibold">Resumen</h2>
            <p className="flex justify-between text-sm text-muted-foreground">
              <span>Productos</span><span>{cart.lines.length}</span>
            </p>
            <p className="flex items-baseline justify-between pt-2">
              <span className="font-semibold">Total</span>
              <span className="text-2xl font-semibold">{money(total)}</span>
            </p>
            {error && <ErrorBanner message={error} />}
            <Button size="lg" disabled={sending} onClick={submit}>{sending ? 'Creando orden…' : 'Crear orden'}</Button>
            <p className="flex gap-2 text-sm text-muted-foreground">
              <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
              Al crear la orden se reserva el stock y tienes 15 minutos para pagarla.
            </p>
          </aside>
        </div>
      )}
    </>
  )
}
