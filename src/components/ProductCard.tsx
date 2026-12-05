import { useState, type FormEvent } from 'react'
import type { Product } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { money } from '@/lib/format'

interface Props {
  product: Product
  inCart: number
  onAdd: (product: Product, quantity: number) => void
}

export function ProductCard({ product, inCart, onAdd }: Props) {
  const orderable = product.availableStock >= product.minQuantity
  const [quantity, setQuantity] = useState(String(product.minQuantity))

  function submit(event: FormEvent) {
    event.preventDefault()
    onAdd(product, Number(quantity))
  }

  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-1">
        <div className="mb-2 grid h-24 place-items-center overflow-hidden rounded-md bg-muted text-sm text-muted-foreground">
          {product.imageUrl ? <img src={product.imageUrl} alt="" className="h-full object-contain" /> : 'foto'}
        </div>
        <p className="text-xs text-muted-foreground">
          {product.brand.name} · {product.category} · {product.sku}
        </p>
        <h2 className="font-semibold">{product.name}</h2>
        <p className="text-sm text-muted-foreground">
          {product.unit} · mínimo {product.minQuantity}
        </p>
        {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-lg font-bold">{money(product.price)}</span>
          <Badge variant={orderable ? 'secondary' : 'destructive'}>
            {orderable ? `Stock: ${product.availableStock}` : 'Sin stock suficiente'}
          </Badge>
        </div>
        <form onSubmit={submit} className="flex gap-2 pt-2">
          <Input
            type="number"
            aria-label={`Cantidad de ${product.name}`}
            className="w-24"
            min={product.minQuantity}
            max={product.availableStock}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            disabled={!orderable}
            required
          />
          <Button type="submit" className="flex-1" disabled={!orderable}>Agregar</Button>
        </form>
        {inCart > 0 && <p role="status" className="text-sm text-muted-foreground">En el carrito: {inCart}</p>}
      </CardContent>
    </Card>
  )
}
