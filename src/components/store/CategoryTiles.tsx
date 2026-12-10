import type { Product } from '@/api/types'
import { counted } from '@/store/categories'

interface Props {
  products: Product[]
  selected: string
  onSelect: (category: string) => void
}

// Flat category chips with the product count
export function CategoryTiles({ products, selected, onSelect }: Props) {
  const categories = counted(products, (p) => p.category, (p) => p.category)
  return (
    <nav aria-label="Categorías">
      <ul className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <li key={c.label}>
            <button
              type="button"
              aria-pressed={selected === c.label}
              // A second tap on the same chip shows everything again
              onClick={() => onSelect(selected === c.label ? '' : c.label)}
              className={`flex h-12 items-center gap-2 rounded-xl px-5 text-base font-semibold ${
                selected === c.label ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-foreground/5'
              }`}
            >
              {c.label}
              <span className="text-sm font-medium opacity-50">{c.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
