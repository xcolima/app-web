import type { OrderStatus } from '@/api/types'
import { Badge } from '@/components/ui/badge'

const statuses: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: 'EN PROCESO', color: 'text-muted-foreground' },
  CREATED: { label: 'POR PAGAR', color: 'text-amber-700' },
  CONFIRMED: { label: 'CONFIRMADA', color: 'text-green-700' },
  CANCELLED: { label: 'CANCELADA', color: 'text-destructive' },
  REJECTED: { label: 'RECHAZADA', color: 'text-destructive' },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, color } = statuses[status]
  return <Badge variant="outline" className={`border-current font-bold ${color}`}>{label}</Badge>
}
