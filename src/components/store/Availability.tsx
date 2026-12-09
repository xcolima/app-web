import type { Product } from '@/api/types'
import { orderable } from '@/store/filters'

// Stock is quiet information; only running out gets a status color
export function Availability({ product }: { product: Product }) {
  return orderable(product)
    ? <p className="text-xs text-muted-foreground">{product.availableStock} en tu sede</p>
    : <p className="text-xs font-medium text-destructive">Sin stock suficiente</p>
}
