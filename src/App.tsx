import { useCallback, useState } from 'react'
import type { Session } from './api/types'
import { ShopPage } from './pages/ShopPage'
import { LoginPage } from './pages/LoginPage'
import { loadSession, saveSession } from './session'

export function App() {
  const [session, setSession] = useState(loadSession)
  const [notice, setNotice] = useState('')

  const start = (next: Session) => {
    saveSession(next)
    setNotice('')
    setSession(next)
  }

  const end = useCallback((reason = '') => {
    saveSession(null)
    setNotice(reason)
    setSession(null)
  }, [])

  return session ? <ShopPage session={session} onLogout={end} /> : <LoginPage notice={notice} onLogin={start} />
}
