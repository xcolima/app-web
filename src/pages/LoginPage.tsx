import '@fontsource-variable/instrument-sans'
import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError, login } from '@/api/client'
import type { Session } from '@/api/types'
import mark from '@/assets/logo-mark.svg'
import { ErrorBanner } from '@/components/Feedback'
import { Logo } from '@/components/Logo'

interface Props {
  notice: string
  onLogin: (session: Session) => void
}

const field = 'h-12 w-full rounded-xl border border-[#0e1116]/15 bg-white px-4 text-base outline-none placeholder:text-[#0e1116]/40 focus:border-[#0e1116] focus:ring-4 focus:ring-[#c6f135]/60'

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
    <div className="grid min-h-screen bg-[#f3f5ef] font-['Instrument_Sans_Variable',sans-serif] text-[#0e1116] lg:grid-cols-[minmax(0,1fr)_1.2fr]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Logo />
        <main className="m-auto w-full max-w-sm py-12">
          <h1 className="text-4xl font-semibold tracking-tight">Bienvenido</h1>
          <p className="mt-2 text-[#0e1116]/60">Ingresa con la cuenta de tu ferretería.</p>
          <form onSubmit={submit} aria-label="Ingresa a tu cuenta" className="mt-9 flex flex-col gap-3">
            <label htmlFor="email" className="sr-only">Correo</label>
            <input id="email" name="email" type="email" placeholder="Correo" autoComplete="username" maxLength={120} required className={field} />
            <label htmlFor="password" className="sr-only">Contraseña</label>
            <input id="password" name="password" type="password" placeholder="Contraseña" autoComplete="current-password" maxLength={72} required className={field} />
            {error && <ErrorBanner message={error} />}
            <button
              type="submit"
              disabled={sending}
              className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#c6f135] text-base font-semibold hover:brightness-95 disabled:opacity-60"
            >
              {sending ? 'Ingresando…' : <>Ingresar <ArrowRight className="size-4" aria-hidden /></>}
            </button>
          </form>
          <p className="mt-6 text-sm text-[#0e1116]/50">Solo para ferreterías afiliadas.</p>
        </main>
        <p className="text-xs text-[#0e1116]/40">Proyecto de portafolio: datos ficticios y pago simulado.</p>
      </div>

      <aside aria-hidden className="hidden items-center justify-center p-12 lg:flex">
        <div
          className="aspect-square w-full max-w-[46rem] bg-[#0e1116]"
          style={{ mask: `url(${mark}) center / contain no-repeat`, WebkitMask: `url(${mark}) center / contain no-repeat` }}
        />
      </aside>
    </div>
  )
}
