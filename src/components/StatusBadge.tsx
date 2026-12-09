import type { OrderStatus } from '@/api/types'

const statuses: Record<OrderStatus, { label: string; tone: string }> = {
  PENDING: { label: 'En proceso', tone: 'bg-muted text-muted-foreground' },
  CREATED: { label: 'Por pagar', tone: 'bg-warning/15 text-warning' },
  CONFIRMED: { label: 'Confirmada', tone: 'bg-success/12 text-success' },
  CANCELLED: { label: 'Cancelada', tone: 'bg-muted text-muted-foreground' },
  REJECTED: { label: 'Rechazada', tone: 'bg-destructive/12 text-destructive' },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone } = statuses[status]
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone}`}>{label}</span>
}
