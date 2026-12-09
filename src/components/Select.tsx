import { Check, ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Dropdown } from '@/components/Dropdown'

interface Props<T> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  // Shown before the selected option
  prefix: ReactNode
  triggerClass: string
  className?: string
  panelClass?: string
  align?: 'left' | 'right'
  disabled?: boolean
}

// Replaces the browser's select so the list follows the app's design
export function Select<T extends string | number>({ label, value, options, onChange, prefix, ...rest }: Props<T>) {
  const selected = options.find((option) => option.value === value)?.label
  return (
    <Dropdown
      {...rest}
      label={`${label}: ${selected}`}
      trigger={
        <>
          {prefix}
          <span className="min-w-0 flex-1 truncate text-left font-semibold">{selected}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </>
      }
    >
      {(close) => (
        <ul>
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={option.value === value}
                onClick={() => {
                  close()
                  if (option.value !== value) onChange(option.value)
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium ${option.value === value ? 'bg-brand-soft text-brand' : 'hover:bg-muted'}`}
              >
                <span className="min-w-0 flex-1">{option.label}</span>
                {option.value === value && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  )
}
