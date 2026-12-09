import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  label: string
  trigger: ReactNode
  triggerClass: string
  align?: 'left' | 'right'
  className?: string
  panelClass?: string
  disabled?: boolean
  children: (close: () => void) => ReactNode
}

export function Dropdown({ label, trigger, triggerClass, align = 'left', className = '', panelClass = 'sm:w-64', disabled, children }: Props) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // A click outside or Escape closes the panel
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className={`sm:relative ${className}`}>
      <button type="button" aria-label={label} aria-expanded={open} disabled={disabled} className={triggerClass} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        // On phones the panel spans the screen so it never overflows
        <div className={`absolute inset-x-4 z-30 mt-2 rounded-xl bg-popover p-3 shadow-xl sm:inset-x-auto ${panelClass} ${align === 'right' ? 'sm:right-0' : 'sm:left-0'}`}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
