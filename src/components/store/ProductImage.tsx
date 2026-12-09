import { Package } from 'lucide-react'
import type { Product } from '@/api/types'

export function ProductImage({ product, className = '' }: { product: Product; className?: string }) {
  return (
    <div className={`relative grid aspect-square place-items-center overflow-hidden bg-white ${className}`}>
      {product.imageUrl
        ? <img src={product.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        : <Package className="size-12 text-slate-300" aria-hidden />}
    </div>
  )
}
