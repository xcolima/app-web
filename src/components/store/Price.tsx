import { money } from '@/lib/format'

// Plain price with fixed-width digits so columns line up
export function Price({ amount, className = '' }: { amount: number; className?: string }) {
  return <p className={`font-semibold tracking-tight tabular-nums ${className}`}>{money(amount)}</p>
}
