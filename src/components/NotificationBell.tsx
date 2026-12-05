import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  unread: number
  active: boolean
  disabled: boolean
  onClick: () => void
}

export function NotificationBell({ unread, active, disabled, onClick }: Props) {
  return (
    <Button
      variant={active ? 'default' : 'outline'}
      size="icon-sm"
      className="relative"
      aria-label={unread ? `Avisos: ${unread} sin leer` : 'Avisos'}
      aria-current={active ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      <Bell />
      {unread > 0 && (
        <span
          aria-hidden
          className="absolute -top-2 -right-2 min-w-5 rounded-full bg-destructive px-1 text-xs leading-5 font-bold text-white"
        >
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Button>
  )
}
