import type { Product } from '@/api/types'
import { Price } from '@/components/store/Price'
import { ProductImage } from '@/components/store/ProductImage'
import { QuickAdd, type CartActions } from '@/components/store/QuickAdd'
import { orderable } from '@/store/filters'

interface Props {
  product: Product
  cart: CartActions
  onOpen: () => void
}

export function ProductCard({ product, cart, onOpen }: Props) {
  const available = orderable(product)
  return (
    <article className="flex flex-col">
      <div className="relative">
        {/* The title button is the keyboard way in; the picture only helps the mouse */}
        <div aria-hidden onClick={onOpen} className={`cursor-pointer ${available ? '' : 'opacity-50'}`}>
          <ProductImage product={product} className="rounded-2xl" />
        </div>
        {available && <QuickAdd product={product} cart={cart} />}
      </div>
      <Price amount={product.price} className="mt-2 text-xl" />
      <h2 className="line-clamp-2 text-sm leading-5">
        <button type="button" onClick={onOpen} className="text-left hover:text-brand">{product.name}</button>
      </h2>
      <p className="text-xs text-muted-foreground">{product.brand.name} · {product.unit}</p>
      {available
        ? <p className="text-xs text-muted-foreground">mínimo {product.minQuantity} · {product.availableStock} en tu sede</p>
        : <p className="text-xs font-medium text-destructive">Sin stock suficiente</p>}
    </article>
  )
}
