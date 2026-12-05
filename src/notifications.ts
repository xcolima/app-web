import { useCallback, useEffect, useState } from 'react'
import { ApiError, countUnread } from '@/api/client'
import { SESSION_EXPIRED } from '@/lib/messages'

const EVERY = 20_000

// Unread notifications of the store, asked again every few seconds and on each change of screen
export function useUnread(token: string, storeId: number, screen: string, onLogout: (reason?: string) => void) {
  const [unread, setUnread] = useState({ storeId: 0, count: 0 })
  const [tick, setTick] = useState(0)
  const refresh = useCallback(() => setTick((current) => current + 1), [])

  useEffect(() => {
    const ask = () => {
      if (!document.hidden) refresh()
    }
    const timer = setInterval(ask, EVERY)
    document.addEventListener('visibilitychange', ask)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', ask)
    }
  }, [refresh])

  useEffect(() => {
    if (!storeId) return
    const controller = new AbortController()
    countUnread(token, storeId, controller.signal)
      .then((answer) => setUnread({ storeId, count: answer.unread }))
      .catch((failure: unknown) => {
        // Any other failure keeps the last count; the next round tries again
        if (!controller.signal.aborted && failure instanceof ApiError && failure.status === 401) {
          onLogout(SESSION_EXPIRED)
        }
      })
    return () => controller.abort()
  }, [token, storeId, screen, tick, onLogout])

  // A count of another store is never shown
  return { count: unread.storeId === storeId ? unread.count : 0, refresh }
}
