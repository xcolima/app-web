import { useState } from 'react'
import type { Session } from '@/api/types'
import { useCarts } from '@/cart'
import { Logo } from '@/components/Logo'
import { NotificationBell } from '@/components/NotificationBell'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { useUnread } from '@/notifications'
import { CartPage } from './CartPage'
import { CatalogPage } from './CatalogPage'
import { NotificationsPage } from './NotificationsPage'
import { OrderPage } from './OrderPage'
import { OrdersPage } from './OrdersPage'

type Section = 'catalog' | 'cart' | 'orders' | 'notifications'
type View = { name: Section } | { name: 'order'; orderId: string }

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
  // Leaving while an order is being created would lose its answer
  const [sending, setSending] = useState(false)
  const carts = useCarts(user.id)
  const cart = carts.cartOf(storeId ?? 0)
  const unread = useUnread(session.accessToken, storeId ?? 0, view.name, onLogout)

  const tab = (name: Section, label: string) => {
    const active = view.name === name || (name === 'orders' && view.name === 'order')
    return (
      <Button
        variant={active ? 'default' : 'ghost'}
        size="sm"
        aria-current={active ? 'page' : undefined}
        disabled={sending}
        onClick={() => setView({ name })}
      >
        {label}
      </Button>
    )
  }

  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-3">
        <Logo />
        <span className="ml-auto text-sm text-muted-foreground">
          {user.fullName} · {user.jobTitle}
        </span>
        <div className="ml-auto flex items-center gap-3 sm:ml-0">
          {storeId && (
            <NotificationBell
              unread={unread.count}
              active={view.name === 'notifications'}
              disabled={sending}
              onClick={() => setView({ name: 'notifications' })}
            />
          )}
          <Button variant="outline" size="sm" onClick={() => onLogout()}>Salir</Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {!storeId && <p>Tu usuario no tiene ferreterías asignadas.</p>}
        {storeId && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <nav aria-label="Secciones" className="flex gap-1">
                {tab('catalog', 'Catálogo')}
                {tab('cart', `Carrito (${cart.lines.length})`)}
                {tab('orders', 'Mis órdenes')}
              </nav>
              <NativeSelect
                aria-label="Ferretería"
                value={storeId}
                disabled={sending}
                onChange={(e) => {
                  setStoreId(Number(e.target.value))
                  if (view.name === 'order') setView({ name: 'orders' })
                }}
              >
                {user.stores.map((store) => (
                  <NativeSelectOption key={store.id} value={store.id}>{store.name} · {store.city}</NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            {/* The store key resets each page when the store changes */}
            {view.name === 'catalog' && (
              <CatalogPage
                key={storeId}
                session={session}
                storeId={storeId}
                cart={cart.lines}
                onAdd={(product, quantity) => carts.add(storeId, product, quantity)}
                onLogout={onLogout}
              />
            )}
            {view.name === 'cart' && (
              <CartPage
                key={storeId}
                session={session}
                storeId={storeId}
                cart={cart}
                onQuantity={(productId, quantity) => carts.setQuantity(storeId, productId, quantity)}
                onRemove={(productId) => carts.remove(storeId, productId)}
                onKey={(key) => carts.setKey(storeId, key)}
                onSending={setSending}
                onCreated={(order) => {
                  carts.clear(storeId)
                  setView({ name: 'order', orderId: order.orderId })
                }}
                onLogout={onLogout}
              />
            )}
            {view.name === 'orders' && (
              <OrdersPage
                key={storeId}
                session={session}
                storeId={storeId}
                onOpen={(orderId) => setView({ name: 'order', orderId })}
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
                onOpen={(orderId) => setView({ name: 'order', orderId })}
                onLogout={onLogout}
              />
            )}
            {view.name === 'order' && (
              <OrderPage
                key={view.orderId}
                session={session}
                storeId={storeId}
                orderId={view.orderId}
                onBack={() => setView({ name: 'orders' })}
                onLogout={onLogout}
              />
            )}
          </>
        )}
      </main>
    </>
  )
}
