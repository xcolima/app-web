import { ArrowLeft } from 'lucide-react'

export function BackButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="mb-4 flex h-10 items-center gap-2 rounded-full bg-card pr-4 pl-3 text-sm font-semibold hover:bg-card/60 disabled:opacity-50">
      <ArrowLeft className="size-4" aria-hidden />{label}
    </button>
  )
}
