import { money } from '@/lib/format'

// Shop style: small currency, big integer part and raised cents
export function Price({ amount, className = '' }: { amount: number; className?: string }) {
  const [whole, cents] = amount.toFixed(2).split('.')
  return (
    <p className={`font-semibold tracking-tight ${className}`}>
      <span className="sr-only">{money(amount)}</span>
      <span aria-hidden>
        <span className="mr-1 text-[0.5em]">S/</span>
        {Number(whole).toLocaleString('en-US')}
        <sup className="ml-0.5 align-super text-[0.45em]">.{cents}</sup>
      </span>
    </p>
  )
}
