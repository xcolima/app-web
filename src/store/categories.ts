import agriculture from '@/assets/categories/agriculture.svg'
import cement from '@/assets/categories/cement.svg'
import pipe from '@/assets/categories/pipe.svg'
import rebar from '@/assets/categories/rebar.svg'
import type { Product } from '@/api/types'

// A new category without a drawing simply shows its name
export const categoryImages: Record<string, string> = {
  Agricultura: agriculture,
  Cemento: cement,
  Fierro: rebar,
  'Tubería': pipe,
}

export function counted<K>(products: Product[], key: (product: Product) => K, label: (product: Product) => string) {
  const found = new Map<K, { key: K; label: string; count: number }>()
  for (const product of products) {
    const entry = found.get(key(product)) ?? { key: key(product), label: label(product), count: 0 }
    entry.count++
    found.set(entry.key, entry)
  }
  return [...found.values()].sort((a, b) => a.label.localeCompare(b.label, 'es'))
}
