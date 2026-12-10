import mark from '@/assets/logo-mark.svg'

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
      {/* Mark drawn by design/logo/generate.py, tinted with the text color */}
      <span
        aria-hidden="true"
        className="size-10 bg-foreground"
        style={{ mask: `url(${mark}) center / contain no-repeat`, WebkitMask: `url(${mark}) center / contain no-repeat` }}
      />
      Colima
    </span>
  )
}
