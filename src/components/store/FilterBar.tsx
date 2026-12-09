import { ArrowUpDown, ChevronDown } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { Product } from '@/api/types'
import { Dropdown } from '@/components/Dropdown'
import { Select } from '@/components/Select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { counted } from '@/store/categories'
import type { Filters, Sort } from '@/store/filters'

interface Props {
  products: Product[]
  filters: Filters
  onChange: (filters: Filters) => void
}

const trigger = 'flex h-8 items-center gap-1.5 rounded-full bg-card px-3 text-sm font-medium hover:bg-card/60'

const sorts: { value: Sort; label: string }[] = [
  { value: 'name', label: 'Nombre A–Z' },
  { value: 'price-asc', label: 'Menor precio' },
  { value: 'price-desc', label: 'Mayor precio' },
  { value: 'stock', label: 'Más stock' },
]

function Option({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={`flex w-full justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium ${active ? 'bg-brand-soft text-brand' : 'hover:bg-muted'}`}
      >
        <span>{label}</span>
        <span className="text-muted-foreground">{count}</span>
      </button>
    </li>
  )
}

function PriceRange({ filters, onApply }: { filters: Filters; onApply: (filters: Filters) => void }) {
  const [min, setMin] = useState(filters.min?.toString() ?? '')
  const [max, setMax] = useState(filters.max?.toString() ?? '')
  const number = (value: string) => (value === '' ? undefined : Number(value))

  function submit(event: FormEvent) {
    event.preventDefault()
    onApply({ ...filters, min: number(min), max: number(max) })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <Label className="flex-col items-start gap-1 text-xs">
          Mínimo (S/)
          <Input type="number" min={0} step="any" value={min} onChange={(e) => setMin(e.target.value)} />
        </Label>
        <Label className="flex-col items-start gap-1 text-xs">
          Máximo (S/)
          <Input type="number" min={0} step="any" value={max} onChange={(e) => setMax(e.target.value)} />
        </Label>
      </div>
      <Button type="submit">Aplicar precio</Button>
    </form>
  )
}

export function FilterBar({ products, filters, onChange }: Props) {
  const brands = counted(products, (p) => p.brand.id, (p) => p.brand.name)
  const down = <ChevronDown className="size-4" aria-hidden />

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={filters.inStock}
        onClick={() => onChange({ ...filters, inStock: !filters.inStock })}
        className={filters.inStock ? 'h-8 rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand' : trigger}
      >
        Con stock
      </button>
      <Dropdown label="Marcas" triggerClass={trigger} trigger={<>Marcas{down}</>}>
        {(close) => (
          <ul>
            <Option label="Todas las marcas" count={products.length} active={!filters.brandId} onClick={() => { close(); onChange({ ...filters, brandId: undefined }) }} />
            {brands.map((b) => (
              <Option key={b.key} label={b.label} count={b.count} active={filters.brandId === b.key} onClick={() => { close(); onChange({ ...filters, brandId: b.key }) }} />
            ))}
          </ul>
        )}
      </Dropdown>
      <Dropdown label="Precios" triggerClass={trigger} trigger={<>Precios{down}</>}>
        {(close) => <PriceRange filters={filters} onApply={(next) => { close(); onChange(next) }} />}
      </Dropdown>
      <Select<Sort>
        label="Ordenar"
        value={filters.sort}
        options={sorts}
        onChange={(sort) => onChange({ ...filters, sort })}
        align="right"
        className="sm:ml-auto"
        panelClass="sm:w-52"
        triggerClass={`${trigger} text-sm`}
        prefix={
          <>
            <ArrowUpDown className="size-4 text-muted-foreground" aria-hidden />
            <span className="font-normal text-muted-foreground">Ordenar:</span>
          </>
        }
      />
    </div>
  )
}
