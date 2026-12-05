import { useState, type FormEvent } from 'react'
import { ApiError, login } from '@/api/client'
import type { Session } from '@/api/types'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  notice: string
  onLogin: (session: Session) => void
}

export function LoginPage({ notice, onLogin }: Props) {
  const [error, setError] = useState(notice)
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSending(true)
    setError('')
    try {
      onLogin(await login(String(form.get('email')), String(form.get('password'))))
    } catch (failure) {
      const wrong = failure instanceof ApiError && (failure.status === 401 || failure.status === 400)
      setError(wrong ? 'Correo o contraseña incorrectos.' : 'No se pudo iniciar sesión. Intenta otra vez.')
      setSending(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-4">
      <div className="self-center">
        <Logo />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Ingresa a tu cuenta</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Correo</Label>
              <Input id="email" name="email" type="email" autoComplete="username" maxLength={120} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" maxLength={72} required />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={sending}>{sending ? 'Ingresando…' : 'Ingresar'}</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
