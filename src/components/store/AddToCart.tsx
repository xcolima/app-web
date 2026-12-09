import { ShoppingCart } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { Product } from '@/api/types'
import { QuantityStepper } from '@/components/QuantityStepper'
import { Button } from '@/components/ui/button'
import { orderable } from '@/store/filters'

interface Props {
  product: Product
  onAdd: (product: Product, quantity: number) => void
  className?: string
}

export function AddToCart({ product, onAdd, className = '' }: Props) {
  const available = orderable(product)
  const [quantity, setQuantity] = useState(String(product.minQuantity))

  function submit(event: FormEvent) {
    event.preventDefault()
    onAdd(product, Number(quantity))
  }

  function step(delta: number) {
    const next = (Number(quantity) || 0) + delta
    setQuantity(String(Math.min(product.availableStock, Math.max(product.minQuantity, next))))
  }

  return (
    <form onSubmit={submit} className={`flex flex-wrap gap-2 ${className}`}>
      <QuantityStepper
        label={product.name}
        className="flex-[1_0_6.5rem]"
        min={product.minQuantity}
        max={product.availableStock}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        onStep={step}
        disabled={!available}
        required
      />
      <Button type="submit" className="flex-[1_0_6.5rem]" disabled={!available}>
        <ShoppingCart aria-hidden />{available ? <span>Añadir<span className="sr-only"> al carrito</span></span> : 'Sin stock'}
      </Button>
    </form>
  )
}
