import { Store } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Product, Session } from '@/api/types'
import { useCarts } from '@/cart'
import { BackButton } from '@/components/BackButton'
import { EmptyState } from '@/components/Feedback'
import { AddedToast } from '@/components/store/AddedToast'
import { Footer } from '@/components/store/Footer'
import { Header, type Section } from '@/components/store/Header'
import { useUnread } from '@/notifications'
import { NO_FILTERS, type Filters } from '@/store/filters'
import { useProducts } from '@/store/useProducts'
import { useReorder } from '@/store/useReorder'
import { CartPage } from './CartPage'
import { CatalogPage } from './CatalogPage'
import { NotificationsPage } from './NotificationsPage'
import { OrderPage } from './OrderPage'
import { OrdersPage } from './OrdersPage'

const backLabels = { catalog: 'Inicio', cart: 'Carrito', orders: 'Mis órdenes', notifications: 'Avisos', order: 'Orden' }

type View = { name: Exclude<Section, 'catalog'> } | { name: 'catalog'; productId?: number } | { name: 'order'; orderId: string; back: View }

interface Props {
  session: Session
  onLogout: (reason?: string) => void
}

// The selected store survives a reload
function useStore(session: Session) {
  const { stores, id } = session.user
  const storageKey = `colima.store.${id}`
  const [storeId, setStoreId] = useState(() => {
    const saved = Number(sessionStorage.getItem(storageKey))
    return stores.some((store) => store.id === saved) ? saved : stores[0]?.id
  })
  const select = (next: number) => {
    sessionStorage.setItem(storageKey, String(next))
    setStoreId(next)
  }
  return [storeId, select] as const
}

export function ShopPage({ session, onLogout }: Props) {
  const { user } = session
  const [storeId, setStoreId] = useStore(session)
  const [view, setView] = useState<View>({ name: 'catalog' })
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [added, setAdded] = useState<{ name: string }>()
  // Leaving while an order is being created would lose its answer
  const [sending, setSending] = useState(false)
  const carts = useCarts(user.id)
  const cart = carts.cartOf(storeId ?? 0)
  const unread = useUnread(session.accessToken, storeId ?? 0, view.name, onLogout)
  const catalog = useProducts(session.accessToken, storeId ?? 0, view.name === 'catalog', onLogout)
  const reorder = useReorder(session.accessToken, storeId ?? 0, view.name === 'catalog', onLogout)

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(undefined), 4000)
    return () => clearTimeout(timer)
  }, [added])

  // Each screen starts at the top, except the list when coming back from a product
  const listScroll = useRef(0)
  const productId = view.name === 'catalog' ? view.productId : undefined
  useEffect(() => {
    window.scrollTo({ top: view.name === 'catalog' && !productId ? listScroll.current : 0, behavior: 'instant' })
  }, [view.name, productId])

  function add(product: Product, quantity: number) {
    carts.add(storeId ?? 0, product, quantity)
    setAdded({ name: product.name })
  }

  function open(next: View) {
    setAdded(undefined)
    listScroll.current = 0
    setView(next)
  }

  // The order remembers the screen it was opened from
  function openOrder(orderId: string) {
    setAdded(undefined)
    if (view.name === 'catalog' && !view.productId) listScroll.current = window.scrollY
    setView({ name: 'order', orderId, back: view.name === 'order' ? view.back : view })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        user={user}
        token={session.accessToken}
        onRead={unread.refresh}
        onOrder={openOrder}
        storeId={storeId}
        query={filters.query}
        lines={cart.lines.length}
        unread={unread.count}
        disabled={sending}
        onStore={(next) => {
          setStoreId(next)
          setFilters(NO_FILTERS)
          setAdded(undefined)
          if (view.name === 'order') setView({ name: 'orders' })
          if (view.name === 'catalog') setView({ name: 'catalog' })
        }}
        onSearch={(query) => {
          setFilters({ ...NO_FILTERS, sort: filters.sort, query })
          open({ name: 'catalog' })
        }}
        onHome={() => {
          setFilters(NO_FILTERS)
          open({ name: 'catalog' })
        }}
        onSection={(name) => open({ name })}
        onLogout={onLogout}
      />
      <main className="flex-1 pb-10">
        {!storeId && <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6"><EmptyState icon={Store} title="Tu usuario no tiene ferreterías asignadas." /></div>}
        {storeId && view.name === 'catalog' && (
          <CatalogPage
            products={catalog.products}
            error={catalog.error}
            cart={{
              inCart: (id) => cart.lines.find((line) => line.productId === id)?.quantity ?? 0,
              // The card itself shows the change, so no toast here
              onQuick: (product) => carts.add(storeId, product, product.minQuantity),
              onQuantity: (id, quantity) => carts.setQuantity(storeId, id, quantity),
              onRemove: (id) => carts.remove(storeId, id),
            }}
            reorder={reorder}
            filters={filters}
            productId={view.productId}
            onRetry={catalog.retry}
            onFilters={setFilters}
            onProduct={(next) => {
              if (next && !view.productId) listScroll.current = window.scrollY
              setView({ name: 'catalog', productId: next })
            }}
            onAdd={add}
          />
        )}
        {storeId && view.name !== 'catalog' && (
          <div className="mx-auto max-w-6xl px-4 pt-2 sm:px-6">
            {/* Blocked while an order is being created */}
            {view.name !== 'order' && (
              <BackButton
                label="Inicio"
                disabled={sending}
                onClick={() => {
                  setFilters(NO_FILTERS)
                  open({ name: 'catalog' })
                }}
              />
            )}
            {/* The store key resets each page when the store changes */}
            {view.name === 'cart' && (
              <CartPage
                key={storeId}
                session={session}
                storeId={storeId}
                cart={cart}
                onQuantity={(productId, quantity) => carts.setQuantity(storeId, productId, quantity)}
                onRemove={(productId) => carts.remove(storeId, productId)}
                onKey={(key) => carts.setKey(storeId, key)}
                onBrowse={() => open({ name: 'catalog' })}
                onSending={setSending}
                onCreated={(order) => {
                  carts.clear(storeId)
                  setView({ name: 'order', orderId: order.orderId, back: { name: 'orders' } })
                }}
                onLogout={onLogout}
              />
            )}
            {view.name === 'orders' && (
              <OrdersPage
                key={storeId}
                session={session}
                storeId={storeId}
                onOpen={openOrder}
                onLogout={onLogout}
              />
            )}
            {view.name === 'notifications' && (
              <NotificationsPage
                key={storeId}
                session={session}
                storeId={storeId}
                unread={unread.count}
                onRead={unread.refresh}
                onOpen={openOrder}
                onLogout={onLogout}
              />
            )}
            {view.name === 'order' && (
              <OrderPage
                key={view.orderId}
                session={session}
                storeId={storeId}
                orderId={view.orderId}
                backLabel={backLabels[view.back.name]}
                onBack={() => setView(view.back)}
                onLogout={onLogout}
              />
            )}
          </div>
        )}
      </main>
      <Footer />
      {added && view.name === 'catalog' && <AddedToast name={added.name} onCart={() => open({ name: 'cart' })} />}
    </div>
  )
}
