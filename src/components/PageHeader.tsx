import type { ReactNode } from 'react'

interface Props {
  title: string
  detail?: string
  children?: ReactNode
}

export function PageHeader({ title, detail, children }: Props) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
      </div>
      {children}
    </div>
  )
}
