import { Bell, ChevronDown, ClipboardList, LogOut, MapPin, Moon, Search, ShoppingBasket, Sun, User as UserIcon } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { User } from '@/api/types'
import { Dropdown } from '@/components/Dropdown'
import { Logo } from '@/components/Logo'
import { Select } from '@/components/Select'
import { NotificationMenu } from '@/components/store/NotificationMenu'
import { useTheme } from '@/theme'

export type Section = 'catalog' | 'cart' | 'orders' | 'notifications'

interface Props {
  user: User
  token: string
  storeId?: number
  query: string
  lines: number
  unread: number
  disabled: boolean
  onStore: (storeId: number) => void
  onSearch: (query: string) => void
  onHome: () => void
  onSection: (section: Section) => void
  onRead: () => void
  onOrder: (orderId: string) => void
  onLogout: (reason?: string) => void
}

const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-muted'

function SearchBar({ query, disabled, onSearch }: Pick<Props, 'query' | 'disabled' | 'onSearch'>) {
  const [text, setText] = useState(query)
  // Clearing the filters empties the box too
  useEffect(() => setText(query), [query])

  function submit(event: FormEvent) {
    event.preventDefault()
    onSearch(text.trim())
  }

  return (
    <form role="search" onSubmit={submit} className="order-last flex h-11 w-full items-center rounded-full bg-card pl-1 focus-within:ring-[3px] focus-within:ring-ring/40 lg:order-none lg:w-auto lg:flex-1">
      <button type="submit" aria-label="Buscar" disabled={disabled} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted">
        <Search className="size-5" aria-hidden />
      </button>
      <input
        type="search"
        aria-label="Buscar productos"
        placeholder="Busca cemento, fierro, tubos…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={disabled}
        className="min-w-0 flex-1 bg-transparent pr-4 pl-2 text-sm outline-none"
      />
    </form>
  )
}

export function Header(props: Props) {
  const { user, storeId, lines, unread, disabled, onSection } = props
  const [dark, toggleTheme] = useTheme()

  return (
    <header className="z-20 bg-background/80 backdrop-blur-xl lg:sticky lg:top-0">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
        <button type="button" aria-label="Ir al inicio" disabled={disabled} onClick={props.onHome} className="lg:mr-2">
          <Logo />
        </button>
        <Dropdown
          label="Mi cuenta y pedidos"
          disabled={disabled}
          triggerClass="flex h-11 items-center gap-2 rounded-full bg-card px-4 text-left hover:bg-card/60"
          trigger={
            <>
              <UserIcon className="size-5" aria-hidden />
              <span className="hidden text-sm font-medium sm:block">{user.fullName.split(' ')[0]}</span>
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
            </>
          }
        >
          {(close) => (
            <>
              <div className="mb-3 px-3">
                <p className="font-semibold">{user.fullName}</p>
                <p className="text-sm text-muted-foreground">{user.jobTitle}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
              {storeId && (
                <>
                  <button type="button" className={item} onClick={() => { close(); onSection('orders') }}>
                    <ClipboardList className="size-4" aria-hidden />Mis órdenes
                  </button>
                  <button type="button" className={item} onClick={() => { close(); onSection('notifications') }}>
                    <Bell className="size-4" aria-hidden />Avisos
                  </button>
                </>
              )}
              <button type="button" className={item} onClick={() => { close(); toggleTheme() }}>
                {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
                {dark ? 'Tema claro' : 'Tema oscuro'}
              </button>
              <button type="button" className={`${item} text-destructive`} onClick={() => props.onLogout()}>
                <LogOut className="size-4" aria-hidden />Salir
              </button>
            </>
          )}
        </Dropdown>
        {storeId && (
          <Select
            label="Ferretería"
            value={storeId}
            options={user.stores.map((store) => ({ value: store.id, label: `${store.name} · ${store.city}` }))}
            onChange={props.onStore}
            disabled={disabled}
            className="order-last w-full lg:order-none lg:w-96"
            panelClass="sm:w-96"
            triggerClass="flex h-11 w-full items-center gap-2 rounded-full bg-card px-4 text-sm hover:bg-card/60 disabled:opacity-50"
            prefix={
              <>
                <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="shrink-0 text-muted-foreground">Pides para:</span>
              </>
            }
          />
        )}
        {storeId && <SearchBar query={props.query} disabled={disabled} onSearch={props.onSearch} />}
        <div className="ml-auto flex items-center gap-2">
          {storeId && (
            <NotificationMenu
              key={storeId}
              token={props.token}
              storeId={storeId}
              unread={unread}
              disabled={disabled}
              onRead={props.onRead}
              onOrder={props.onOrder}
              onAll={() => onSection('notifications')}
              onLogout={props.onLogout}
            />
          )}
          {storeId && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSection('cart')}
              aria-label={`Carrito: ${lines} productos`}
              className="flex h-11 items-center gap-2 rounded-full bg-card px-3 text-sm font-semibold hover:bg-card/60 disabled:opacity-50"
            >
              <ShoppingBasket className="size-5" aria-hidden />
              <span className="hidden sm:inline">Carrito</span>
              {lines > 0 && <span aria-hidden className="min-w-5 rounded-full bg-primary px-1 text-xs leading-5 text-primary-foreground">{lines}</span>}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
