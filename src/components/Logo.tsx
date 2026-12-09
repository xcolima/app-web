import mark from '@/assets/logo-mark.svg'

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
      {/* Drawn by design/logo/generate.py */}
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-primary">
        <img src={mark} alt="" className="w-8" />
      </span>
      Colima
    </span>
  )
}
