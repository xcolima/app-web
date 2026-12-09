import type { Product } from '@/api/types'
import { BackButton } from '@/components/BackButton'
import { AddToCart } from '@/components/store/AddToCart'
import { Availability } from '@/components/store/Availability'
import { ProductCard } from '@/components/store/ProductCard'
import { Price } from '@/components/store/Price'
import type { CartActions } from '@/components/store/QuickAdd'
import { ProductImage } from '@/components/store/ProductImage'

interface Props {
  product: Product
  related: Product[]
  cart: CartActions
  onAdd: (product: Product, quantity: number) => void
  onProduct: (productId?: number) => void
  backLabel: string
}

export function ProductDetail({ product, related, cart, onAdd, onProduct, backLabel }: Props) {
  const facts = [
    ['Marca', product.brand.name],
    ['Categoría', product.category],
    ['Código', product.sku],
    ['Presentación', product.unit],
    ['Pedido mínimo', String(product.minQuantity)],
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pt-2 sm:px-6">
      <BackButton label={backLabel} onClick={() => onProduct()} />
      <div className="grid gap-6 rounded-xl bg-card p-4 sm:p-6 md:grid-cols-2">
        <ProductImage product={product} className="rounded-lg" />
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{product.brand.name}</p>
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          <Price amount={product.price} className="text-4xl" />
          <p className="text-muted-foreground">por {product.unit}</p>
          <Availability product={product} />
          {product.description && <p>{product.description}</p>}
          {/* The key restarts the quantity on each product */}
          <AddToCart key={product.id} product={product} onAdd={onAdd} className="max-w-xs" />
          {cart.inCart(product.id) > 0 && <p role="status" className="text-sm font-semibold text-brand">En el carrito: {cart.inCart(product.id)}</p>}
          <dl className="mt-4 text-sm">
            {facts.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 py-1.5">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Más en {product.category}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.slice(0, 4).map((item) => (
              <ProductCard key={item.id} product={item} cart={cart} onOpen={() => onProduct(item.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
