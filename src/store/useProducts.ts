import { useCallback, useEffect, useState } from 'react'
import { ApiError, listAllProducts } from '@/api/client'
import type { Product } from '@/api/types'
import { errorMessage, SESSION_EXPIRED } from '@/lib/messages'

// Catalog of the store, asked again each time the shop is shown so the stock stays current
export function useProducts(token: string, storeId: number, visible: boolean, onLogout: (reason?: string) => void) {
  const [loaded, setLoaded] = useState<{ storeId: number; items: Product[] }>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  useEffect(() => {
    if (!storeId) return
    const controller = new AbortController()
    setError('')
    listAllProducts(token, storeId, controller.signal)
      .then((items) => setLoaded({ storeId, items }))
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
        else setError(errorMessage(failure, 'No se pudo cargar el catálogo.'))
      })
    return () => controller.abort()
  }, [token, storeId, visible, attempt, onLogout])

  // Products of another store are never shown
  return { products: loaded?.storeId === storeId ? loaded.items : undefined, error, retry }
}
