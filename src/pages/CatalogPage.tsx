import { PackageSearch, X } from 'lucide-react'
import type { Product } from '@/api/types'
import { EmptyState, ErrorBanner, Loading } from '@/components/Feedback'
import { CategoryTiles } from '@/components/store/CategoryTiles'
import { FilterBar } from '@/components/store/FilterBar'
import { ProductCard } from '@/components/store/ProductCard'
import type { CartActions } from '@/components/store/QuickAdd'
import { Button } from '@/components/ui/button'
import { money } from '@/lib/format'
import { applyFilters, NO_FILTERS, orderable, type Filters } from '@/store/filters'
import { ProductDetail } from './ProductDetail'

interface Props {
  products?: Product[]
  error: string
  cart: CartActions
  reorder: number[]
  filters: Filters
  productId?: number
  onRetry: () => void
  onFilters: (filters: Filters) => void
  onProduct: (productId?: number) => void
  onAdd: (product: Product, quantity: number) => void
}

const grid = 'grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'

function activeFilters(filters: Filters, products: Product[]) {
  const brand = products.find((p) => p.brand.id === filters.brandId)?.brand.name
  const chips: { label: string; without: Partial<Filters> }[] = []
  if (filters.query) chips.push({ label: `Búsqueda: ${filters.query}`, without: { query: '' } })
  if (filters.brandId) chips.push({ label: `Marca: ${brand ?? filters.brandId}`, without: { brandId: undefined } })
  if (filters.min !== undefined) chips.push({ label: `Desde ${money(filters.min)}`, without: { min: undefined } })
  if (filters.max !== undefined) chips.push({ label: `Hasta ${money(filters.max)}`, without: { max: undefined } })
  return chips
}

export function CatalogPage({ products, error, cart, reorder, filters, productId, onRetry, onFilters, onProduct, onAdd }: Props) {
  const selected = products?.find((product) => product.id === productId)

  if (selected && products) {
    return (
      <ProductDetail
        product={selected}
        related={products.filter((p) => p.category === selected.category && p.id !== selected.id)}
        cart={cart}
        onAdd={onAdd}
        onProduct={onProduct}
        // Back returns to the list as it was, filters included
        backLabel={filters.query ? 'Resultados' : filters.category || 'Catálogo'}
      />
    )
  }

  const shown = applyFilters(products ?? [], filters)
  const chips = activeFilters(filters, products ?? [])
  const title = filters.query ? `Resultados para “${filters.query}”` : filters.category || 'Todo el catálogo'

  // "Order again" only on the untouched home
  const home = !filters.query && chips.length === 0 && !filters.category && !filters.inStock
  const again = home
    ? reorder.flatMap((id) => products?.find((p) => p.id === id && orderable(p)) ?? []).slice(0, 8)
    : []

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-2 sm:px-6">
      {products && <CategoryTiles products={products} selected={filters.category} onSelect={(category) => onFilters({ ...filters, query: '', category })} />}
      {again.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Volver a pedir</h2>
          <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
            {again.map((product) => (
              <div key={product.id} className="w-40 shrink-0 sm:w-48">
                <ProductCard product={product} cart={cart} onOpen={() => onProduct(product.id)} />
              </div>
            ))}
          </div>
        </section>
      )}
      <section>
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h1 className="text-xl font-semibold">{title}</h1>
          {products && <span role="status" className="text-sm text-muted-foreground">{shown.length} {shown.length === 1 ? 'producto' : 'productos'}</span>}
        </div>
        <FilterBar products={products ?? []} filters={filters} onChange={onFilters} />
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                aria-label={`Quitar filtro ${chip.label}`}
                onClick={() => onFilters({ ...filters, ...chip.without })}
                className="flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand"
              >
                {chip.label}<X className="size-3.5" aria-hidden />
              </button>
            ))}
            <button type="button" onClick={() => onFilters(NO_FILTERS)} className="text-xs text-muted-foreground hover:text-foreground">Limpiar todo</button>
          </div>
        )}
        <div className="mt-4">
          {error && <ErrorBanner message={error} onRetry={onRetry} />}
          {!error && !products && <div className={grid}><Loading count={10} className="h-72" /></div>}
          {products && shown.length === 0 && (
            <EmptyState icon={PackageSearch} title="Nada con estos filtros.">
              <Button onClick={() => onFilters(NO_FILTERS)}>Ver todo el catálogo</Button>
            </EmptyState>
          )}
          <div className={grid}>
            {shown.map((product) => (
              <ProductCard key={product.id} product={product} cart={cart} onOpen={() => onProduct(product.id)} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
