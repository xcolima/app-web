import type { Product } from '@/api/types'
import { categoryImages, counted } from '@/store/categories'

interface Props {
  products: Product[]
  selected: string
  onSelect: (category: string) => void
}

export function CategoryTiles({ products, selected, onSelect }: Props) {
  const categories = counted(products, (p) => p.category, (p) => p.category)
  return (
    <nav aria-label="Categorías">
      <ul className="grid grid-cols-4 gap-2 sm:gap-4">
        {categories.map((c) => (
          <li key={c.label}>
            <button
              type="button"
              aria-pressed={selected === c.label}
              // A second tap on the same tile shows everything again
              onClick={() => onSelect(selected === c.label ? '' : c.label)}
              className={`flex h-full w-full flex-col items-center gap-1 rounded-2xl px-1 py-3 text-xs font-medium transition-transform hover:-translate-y-0.5 motion-reduce:transform-none sm:text-sm ${
                selected === c.label ? 'bg-brand-soft text-brand' : 'bg-card'
              }`}
            >
              {categoryImages[c.label] && <img src={categoryImages[c.label]} alt="" className="size-14 sm:size-28" />}
              {c.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
