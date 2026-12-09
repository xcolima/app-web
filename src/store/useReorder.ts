import { useEffect, useState } from 'react'
import { ApiError, listOrders } from '@/api/client'
import { SESSION_EXPIRED } from '@/lib/messages'

// Products from the store's latest confirmed orders, newest first
export function useReorder(token: string, storeId: number, active: boolean, onLogout: (reason?: string) => void) {
  const [found, setFound] = useState<{ storeId: number; ids: number[] }>()

  useEffect(() => {
    if (!active || !storeId) return
    const controller = new AbortController()
    listOrders(token, storeId, 0, controller.signal)
      .then((page) => {
        const lines = page.items.filter((order) => order.status === 'CONFIRMED').flatMap((order) => order.lines)
        setFound({ storeId, ids: [...new Set(lines.map((line) => line.productId))] })
      })
      // The section is optional: without orders the catalog still works
      .catch((failure: unknown) => {
        if (failure instanceof ApiError && failure.status === 401) onLogout(SESSION_EXPIRED)
      })
    return () => controller.abort()
  }, [token, storeId, active, onLogout])

  return found?.storeId === storeId ? found.ids : []
}
