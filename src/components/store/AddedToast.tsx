import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function AddedToast({ name, onCart }: { name: string; onCart: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-30 flex justify-center">
      <div className="pointer-events-auto flex min-w-0 items-center gap-3 rounded-full bg-popover py-2 pr-2 pl-4 text-sm shadow-xl">
        <Check className="size-4 shrink-0 text-success" aria-hidden />
        <p role="status" className="min-w-0 truncate">Añadido: {name}</p>
        <Button size="sm" variant="ghost" className="rounded-full text-brand" onClick={onCart}>Ver carrito</Button>
      </div>
    </div>
  )
}
