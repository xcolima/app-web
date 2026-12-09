import '@fontsource-variable/outfit'
import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError, login } from '@/api/client'
import type { Session } from '@/api/types'
import { ErrorBanner } from '@/components/Feedback'
import { Logo } from '@/components/Logo'
import { Footer } from '@/components/store/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import agricultureInk from '@/assets/categories/agriculture-ink.svg'
import agriculture from '@/assets/categories/agriculture.svg'
import cementInk from '@/assets/categories/cement-ink.svg'
import pipeInk from '@/assets/categories/pipe-ink.svg'
import pipe from '@/assets/categories/pipe.svg'
import rebarInk from '@/assets/categories/rebar-ink.svg'
import rebar from '@/assets/categories/rebar.svg'

interface Props {
  notice: string
  onLogin: (session: Session) => void
}

const field = 'h-12 rounded-full bg-card px-5'
const display = "font-['Outfit_Variable',sans-serif] tracking-tight"
const link = 'rounded-full px-3 py-2 text-sm font-medium hover:bg-muted'

// Brands of the demo catalog
const brands = ['Cumbre', 'Ferrum', 'TuboAndes', 'CampoVerde']

const categories = [
  { name: 'Cemento', image: cementInk, tone: 'bg-primary text-primary-foreground' },
  { name: 'Fierro', image: rebar, tone: 'bg-card' },
  { name: 'Tubería', image: pipe, tone: 'bg-[#1d232d] text-[#f3f5ef]' },
  { name: 'Agricultura', image: agriculture, tone: 'bg-brand-soft' },
]

const steps = [
  ['Elige', 'Precios y stock de la sede que atiende a tu ferretería.'],
  ['Reserva', 'Tu stock queda apartado 15 minutos mientras pagas.'],
  ['Sigue', 'Recibes un aviso en cada cambio de tu orden.'],
]

// Lime shape and the products on it
function Hero() {
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/9] w-full max-w-xl lg:max-w-none">
      <svg viewBox="-15 -25 665 590" className="absolute inset-0 size-full" preserveAspectRatio="none">
        <path d="M150 20C280 -30 520 0 580 130C640 260 600 440 480 500C380 550 290 470 190 480C80 492 0 430 10 310C20 190 40 62 150 20Z" fill="#c6f135" />
      </svg>
      <img src={rebarInk} alt="" className="absolute top-[8%] right-[2%] w-[56%]" />
      <img src={cementInk} alt="" className="absolute top-[7%] left-[22%] w-[58%]" />
      <img src={agricultureInk} alt="" className="absolute top-[40%] left-[3%] w-[28%]" />
      <img src={pipeInk} alt="" className="absolute top-[60%] left-[14%] w-[36%]" />
      <div className="absolute right-[2%] bottom-[6%] hidden w-56 rounded-3xl bg-white/90 p-4 text-[#0e1116] shadow-2xl backdrop-blur sm:block">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span className="grid size-6 place-items-center rounded-full bg-[#c6f135]"><Check className="size-4" /></span>
          Stock reservado
        </p>
        <p className="mt-2 text-xs text-[#5b5f69]">Cemento Portland · 10 bolsas</p>
        <p className={`text-3xl font-semibold ${display}`}>S/ 295.00</p>
      </div>
    </div>
  )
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
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-5 sm:px-6">
        <span className="mr-auto"><Logo /></span>
        <nav aria-label="Secciones" className="hidden gap-1 sm:flex">
          <a href="#categorias" className={link}>Categorías</a>
          <a href="#como-funciona" className={link}>Cómo funciona</a>
        </nav>
        <Button className="h-10 rounded-full px-5 font-semibold" onClick={() => document.getElementById('email')?.focus()}>Ingresar</Button>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-6 sm:px-6 lg:min-h-[36rem] lg:grid-cols-[26rem_1fr] lg:gap-16">
          <div>
            <h1 className={`text-5xl leading-[1.02] font-semibold sm:text-6xl ${display}`}>
              Pide hoy.<br />Construye mañana.
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">El mayorista de tu ferretería, sin llamadas ni esperas.</p>
            <form onSubmit={submit} aria-label="Ingresa a tu cuenta" className="mt-8 flex max-w-sm flex-col gap-3">
              <Label htmlFor="email" className="sr-only">Correo</Label>
              <Input id="email" name="email" type="email" placeholder="Correo" autoComplete="username" maxLength={120} required className={field} />
              <Label htmlFor="password" className="sr-only">Contraseña</Label>
              <Input id="password" name="password" type="password" placeholder="Contraseña" autoComplete="current-password" maxLength={72} required className={field} />
              {error && <ErrorBanner message={error} />}
              <Button type="submit" disabled={sending} className="h-12 rounded-full text-base font-semibold shadow-lg shadow-primary/30">
                {sending ? 'Ingresando…' : 'Ingresar y pedir'}
              </Button>
              <p className="px-5 text-sm text-muted-foreground">Solo para ferreterías afiliadas.</p>
            </form>
          </div>
          <Hero />
        </section>

        <ul aria-label="Marcas" className={`mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-10 text-2xl font-semibold text-muted-foreground/60 ${display}`}>
          {brands.map((brand) => <li key={brand}>{brand}</li>)}
        </ul>

        <section id="categorias" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-10 sm:px-6">
          <h2 className={`text-center text-3xl font-semibold sm:text-4xl ${display}`}>Todo lo que tu obra necesita</h2>
          <ul className="mt-20 grid grid-cols-2 gap-x-4 gap-y-20 lg:grid-cols-4">
            {categories.map(({ name, image, tone }) => (
              <li key={name} className={`flex flex-col items-center rounded-[2rem] pb-6 ${tone}`}>
                <img src={image} alt="" className="-mt-14 size-36 sm:size-44" />
                <p className={`text-xl font-semibold ${display}`}>{name}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-6">
          <ol className="grid gap-8 sm:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title}>
                <span className={`grid size-12 place-items-center rounded-full bg-primary text-xl font-semibold text-primary-foreground ${display}`}>{index + 1}</span>
                <h3 className={`mt-4 text-2xl font-semibold ${display}`}>{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </div>
  )
}
