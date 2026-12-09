import type { Product } from '@/api/types'

export type Sort = 'name' | 'price-asc' | 'price-desc' | 'stock'

export interface Filters {
  query: string
  category: string
  brandId?: number
  min?: number
  max?: number
  inStock: boolean
  sort: Sort
}

export const NO_FILTERS: Filters = { query: '', category: '', inStock: false, sort: 'name' }

export const orderable = (product: Product) => product.availableStock >= product.minQuantity

// Search ignores case and accents
const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const orders: Record<Sort, (a: Product, b: Product) => number> = {
  name: (a, b) => a.name.localeCompare(b.name, 'es'),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  stock: (a, b) => b.availableStock - a.availableStock,
}

export function applyFilters(products: Product[], filters: Filters) {
  const words = plain(filters.query).split(/\s+/).filter(Boolean)
  return products
    .filter((product) => {
      const text = plain(`${product.name} ${product.brand.name} ${product.category} ${product.sku}`)
      return words.every((word) => text.includes(word))
        && (!filters.category || product.category === filters.category)
        && (!filters.brandId || product.brand.id === filters.brandId)
        && (filters.min === undefined || product.price >= filters.min)
        && (filters.max === undefined || product.price <= filters.max)
        && (!filters.inStock || orderable(product))
    })
    .sort(orders[filters.sort])
}
