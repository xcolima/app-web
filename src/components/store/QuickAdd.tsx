import { Minus, Plus, Trash2 } from 'lucide-react'
import type { Product } from '@/api/types'

export interface CartActions {
  inCart: (productId: number) => number
  onQuick: (product: Product) => void
  onQuantity: (productId: number, quantity: number) => void
  onRemove: (productId: number) => void
}

const side = 'grid size-9 shrink-0 place-items-center rounded-full hover:bg-black/10 disabled:opacity-40'

// A round + that adds the minimum order, then turns into a quantity pill
export function QuickAdd({ product, cart }: { product: Product; cart: CartActions }) {
  const quantity = cart.inCart(product.id)

  if (quantity === 0) {
    return (
      <button
        type="button"
        aria-label={`Añadir ${product.minQuantity} de ${product.name}`}
        onClick={() => cart.onQuick(product)}
        className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-md hover:scale-105"
      >
        <Plus className="size-5" aria-hidden />
      </button>
    )
  }

  const minimum = quantity <= product.minQuantity
  return (
    <div className="absolute inset-x-2 top-2 flex items-center justify-between rounded-full bg-primary p-0.5 text-primary-foreground shadow-md">
      <button
        type="button"
        className={side}
        aria-label={minimum ? `Quitar ${product.name}` : `Quitar una unidad de ${product.name}`}
        onClick={() => (minimum ? cart.onRemove(product.id) : cart.onQuantity(product.id, quantity - 1))}
      >
        {minimum ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
      </button>
      {/* Typing matters here: a hardware store may order hundreds */}
      <input
        key={quantity}
        type="number"
        aria-label={`Cantidad de ${product.name}`}
        defaultValue={quantity}
        onBlur={(e) => {
          const next = Number(e.target.value)
          e.target.value = String(quantity)
          if (next !== quantity) cart.onQuantity(product.id, next)
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
        className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-sm font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={side}
        aria-label={`Agregar una unidad de ${product.name}`}
        disabled={quantity >= product.availableStock}
        onClick={() => cart.onQuantity(product.id, quantity + 1)}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  )
}
