import type { Session } from './api/types'

const KEY = 'colima.session'

// The session ends when the browser tab closes
export function loadSession(): Session | null {
  try {
    const stored = sessionStorage.getItem(KEY)
    return stored ? (JSON.parse(stored) as Session) : null
  } catch {
    return null
  }
}

export function saveSession(session: Session | null) {
  if (session) sessionStorage.setItem(KEY, JSON.stringify(session))
  else sessionStorage.removeItem(KEY)
}
