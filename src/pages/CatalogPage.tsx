import { useEffect, useState } from 'react'
import { ApiError, listBrands, listProducts } from '@/api/client'
import type { Brand, Product, ProductPage, Session } from '@/api/types'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { CartLine } from '@/cart'
import { errorMessage, SESSION_EXPIRED } from '@/lib/messages'

interface Props {
  session: Session
  storeId: number
  cart: CartLine[]
  onAdd: (product: Product, quantity: number) => void
  onLogout: (reason?: string) => void
}

export function CatalogPage({ session, storeId, cart, onAdd, onLogout }: Props) {
  const { accessToken } = session
  const [brandId, setBrandId] = useState<number>()
  const [page, setPage] = useState(0)
  const [brands, setBrands] = useState<Brand[]>([])
  const [products, setProducts] = useState<ProductPage>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setProducts(undefined)
    setError('')
    Promise.all([
      listBrands(accessToken, controller.signal),
      listProducts(accessToken, { storeId, brandId, page }, controller.signal),
    ])
      .then(([nextBrands, nextProducts]) => {
        setBrands(nextBrands)
        setProducts(nextProducts)
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setError(errorMessage(failure, 'No se pudo cargar el catálogo.'))
      })
    return () => controller.abort()
  }, [accessToken, storeId, brandId, page, attempt, onLogout])

  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">Catálogo</h1>
      <div className="mb-4">
        <NativeSelect aria-label="Marca" value={brandId ?? ''} onChange={(e) => { setBrandId(Number(e.target.value) || undefined); setPage(0) }}>
          <NativeSelectOption value="">Todas las marcas</NativeSelectOption>
          {brands.map((brand) => (
            <NativeSelectOption key={brand.id} value={brand.id}>{brand.name}</NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {error && (
        <div role="alert" className="flex items-center gap-3 text-destructive">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={() => setAttempt(attempt + 1)}>Reintentar</Button>
        </div>
      )}
      {!error && !products && <p className="text-muted-foreground">Cargando…</p>}
      {products && (
        <>
          {products.items.length === 0 && <p>No hay productos para este filtro.</p>}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
            {products.items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                inCart={cart.find((line) => line.productId === product.id)?.quantity ?? 0}
                onAdd={onAdd}
              />
            ))}
          </div>
          {products.totalPages > 1 && (
            <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3">
              <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
              <span className="text-sm">Página {page + 1} de {products.totalPages}</span>
              <Button variant="outline" disabled={page + 1 >= products.totalPages} onClick={() => setPage(page + 1)}>Siguiente</Button>
            </nav>
          )}
        </>
      )}
    </>
  )
}
