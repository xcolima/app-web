import { Ban, CircleCheck, CircleX, Clock, type LucideIcon } from 'lucide-react'
import type { Notification } from '@/api/types'

export const notificationLooks: Record<Notification['type'], { icon: LucideIcon; color: string }> = {
  ORDER_CREATED: { icon: Clock, color: 'bg-warning/15 text-warning' },
  ORDER_CONFIRMED: { icon: CircleCheck, color: 'bg-success/12 text-success' },
  ORDER_CANCELLED: { icon: Ban, color: 'bg-muted text-muted-foreground' },
  ORDER_REJECTED: { icon: CircleX, color: 'bg-destructive/12 text-destructive' },
}
