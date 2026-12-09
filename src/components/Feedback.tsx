import type { LucideIcon } from 'lucide-react'
import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <p className="mr-auto min-w-0 flex-1">{message}</p>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Reintentar</Button>}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card px-4 py-14 text-center">
      <Icon className="size-9 text-muted-foreground" aria-hidden />
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  )
}

// Placeholder blocks shown while a screen loads
export function Loading({ count, className }: { count: number; className: string }) {
  return (
    <>
      <p role="status" className="sr-only">Cargando…</p>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden className={`animate-pulse rounded-xl bg-muted ${className}`} />
      ))}
    </>
  )
}
