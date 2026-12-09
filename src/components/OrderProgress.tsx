import { Check, X } from 'lucide-react'
import type { OrderStatus } from '@/api/types'

const steps = ['Orden enviada', 'Stock reservado', 'Pago confirmado']

// How many steps each status completed; a stopped order marks the next one as failed
const done: Record<OrderStatus, number> = { PENDING: 1, CREATED: 2, CONFIRMED: 3, CANCELLED: 2, REJECTED: 1 }

export function OrderProgress({ status }: { status: OrderStatus }) {
  const stopped = status === 'CANCELLED' || status === 'REJECTED'
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, index) => {
        const completed = index < done[status]
        const failed = stopped && index === done[status]
        return (
          <li key={step} className="flex items-center gap-3 text-sm">
            <span
              aria-hidden
              className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${
                completed ? 'border-success bg-success text-card' : failed ? 'border-destructive text-destructive' : ''
              }`}
            >
              {completed && <Check className="size-3.5" />}
              {failed && <X className="size-3.5" />}
            </span>
            <span className={completed || failed ? 'font-medium' : 'text-muted-foreground'}>
              {failed ? (status === 'CANCELLED' ? 'Orden cancelada' : 'Orden rechazada') : step}
              <span className="sr-only">{completed ? ' (hecho)' : failed ? '' : ' (pendiente)'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
