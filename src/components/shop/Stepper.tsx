'use client'

import { formatQty, MAX_QTY, type Unit } from '@/lib/order'
import { MinusIcon, PlusIcon } from './icons'

export function Stepper({
  qty,
  unit,
  name,
  onDec,
  onInc,
  tone = 'solid',
  className = '',
}: {
  qty: number
  unit: Unit
  name: string
  onDec: () => void
  onInc: () => void
  tone?: 'solid' | 'light'
  className?: string
}) {
  const solid = tone === 'solid'
  return (
    <div
      role="group"
      aria-label={`Количество: ${name}`}
      className={`flex h-11 items-center justify-between rounded-full ${solid ? 'bg-cucumber text-milk' : 'border border-line bg-white text-ink'} ${className}`}
    >
      <button
        type="button"
        onClick={onDec}
        className={`grid size-11 shrink-0 place-items-center rounded-full transition ${solid ? 'hover:bg-white/15' : 'hover:bg-milk'}`}
        aria-label={qty <= 0 ? 'Убрать' : `Уменьшить количество: ${name}`}
      >
        <MinusIcon className="size-5" />
      </button>
      <span className="min-w-0 truncate px-1 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
        {formatQty(qty, unit)}
      </span>
      <button
        type="button"
        onClick={onInc}
        disabled={qty >= MAX_QTY}
        className={`grid size-11 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${solid ? 'hover:bg-white/15' : 'hover:bg-milk'}`}
        aria-label={`Увеличить количество: ${name}`}
      >
        <PlusIcon className="size-5" />
      </button>
    </div>
  )
}
