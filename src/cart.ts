import { useCallback, useEffect, useState } from 'react'
import type { Product } from '@/api/types'

export interface CartLine {
  productId: number
  name: string
  unit: string
  price: number
  minQuantity: number
  availableStock: number
  quantity: number
}

export interface Cart {
  lines: CartLine[]
  // Idempotency key of an order attempt without a clear answer
  key?: string
}

const EMPTY: Cart = { lines: [] }

function load(storageKey: string): Record<number, Cart> {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey) ?? '{}') as Record<number, Cart>
  } catch {
    return {}
  }
}

function clamp(quantity: number, line: { minQuantity: number; availableStock: number }) {
  const whole = Math.floor(quantity) || line.minQuantity
  return Math.min(line.availableStock, Math.max(line.minQuantity, whole))
}

// One cart per store, because an order belongs to a single store
export function useCarts(userId: number) {
  const storageKey = `colima.carts.${userId}`
  const [carts, setCarts] = useState(() => load(storageKey))

  useEffect(() => sessionStorage.setItem(storageKey, JSON.stringify(carts)), [storageKey, carts])

  // Changing the lines makes it a different order, so the key is dropped
  const change = useCallback((storeId: number, edit: (lines: CartLine[]) => CartLine[]) => {
    setCarts((all) => ({ ...all, [storeId]: { lines: edit(all[storeId]?.lines ?? []) } }))
  }, [])

  const add = useCallback((storeId: number, product: Product, quantity: number) => {
    change(storeId, (lines) => {
      const current = lines.find((line) => line.productId === product.id)
      const next: CartLine = {
        productId: product.id,
        name: product.name,
        unit: product.unit,
        price: product.price,
        minQuantity: product.minQuantity,
        availableStock: product.availableStock,
        quantity: clamp((current?.quantity ?? 0) + quantity, product),
      }
      return current ? lines.map((line) => (line === current ? next : line)) : [...lines, next]
    })
  }, [change])

  const setQuantity = useCallback((storeId: number, productId: number, quantity: number) => {
    change(storeId, (lines) =>
      lines.map((line) => (line.productId === productId ? { ...line, quantity: clamp(quantity, line) } : line)))
  }, [change])

  const remove = useCallback((storeId: number, productId: number) => {
    change(storeId, (lines) => lines.filter((line) => line.productId !== productId))
  }, [change])

  const setKey = useCallback((storeId: number, key?: string) => {
    setCarts((all) => ({ ...all, [storeId]: { lines: all[storeId]?.lines ?? [], key } }))
  }, [])

  const clear = useCallback((storeId: number) => {
    setCarts((all) => ({ ...all, [storeId]: EMPTY }))
  }, [])

  const cartOf = (storeId: number) => carts[storeId] ?? EMPTY

  return { cartOf, add, setQuantity, remove, setKey, clear }
}
