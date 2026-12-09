import { Minus, Plus } from 'lucide-react'
import type { ComponentProps } from 'react'

interface Props extends ComponentProps<'input'> {
  label: string
  onStep: (delta: number) => void
}

const side = 'grid w-9 shrink-0 place-items-center text-muted-foreground hover:bg-accent disabled:opacity-40'

export function QuantityStepper({ label, onStep, disabled, className = '', ...input }: Props) {
  return (
    <div className={`flex h-9 overflow-hidden rounded-md bg-muted focus-within:ring-[3px] focus-within:ring-ring/50 ${className}`}>
      <button type="button" className={side} aria-label={`Quitar una unidad de ${label}`} disabled={disabled} onClick={() => onStep(-1)}>
        <Minus className="size-4" aria-hidden />
      </button>
      <input
        {...input}
        type="number"
        aria-label={`Cantidad de ${label}`}
        disabled={disabled}
        className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-sm font-semibold outline-none disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" className={side} aria-label={`Agregar una unidad de ${label}`} disabled={disabled} onClick={() => onStep(1)}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  )
}
