import { useState } from 'react'
import { ApiError, createOrder } from '@/api/client'
import type { Order, Session } from '@/api/types'
import type { Cart } from '@/cart'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
      <h1 className="mb-3 text-2xl font-bold">Carrito</h1>
      {cart.lines.length === 0 && <p>Tu carrito está vacío.</p>}
      {cart.lines.length > 0 && (
        <Card>
          <CardContent className="flex flex-col gap-3">
            <ul className="divide-y">
              {cart.lines.map((line) => (
                <li key={line.productId} className="flex flex-wrap items-center gap-3 py-2">
                  <div className="mr-auto">
                    <p className="font-semibold">{line.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {money(line.price)} · {line.unit} · mínimo {line.minQuantity}
                    </p>
                  </div>
                  <Input
                    // A new key resets the field when the quantity is corrected
                    key={line.quantity}
                    type="number"
                    aria-label={`Cantidad de ${line.name}`}
                    className="w-24"
                    min={line.minQuantity}
                    max={line.availableStock}
                    defaultValue={line.quantity}
                    disabled={sending}
                    onBlur={(e) => {
                      const next = Number(e.target.value)
                      if (next === line.quantity) return
                      props.onQuantity(line.productId, next)
                      e.target.value = String(line.quantity)
                    }}
                    onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                  />
                  <span className="w-28 text-right font-bold">{money(line.price * line.quantity)}</span>
                  <Button variant="ghost" size="sm" disabled={sending} onClick={() => props.onRemove(line.productId)}>
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xl font-bold">Total: {money(total)}</span>
              <Button disabled={sending} onClick={submit}>{sending ? 'Creando orden…' : 'Crear orden'}</Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Al crear la orden se reserva el stock y tienes 15 minutos para pagarla.
            </p>
          </CardContent>
        </Card>
      )}
    </>
  )
}
