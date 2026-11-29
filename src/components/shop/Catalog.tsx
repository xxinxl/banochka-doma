'use client'

import Image from 'next/image'
import { useMemo, useState } from 'react'
import {
  AVAILABILITY_LABEL,
  CATEGORIES,
  formatRub,
  SUBCATEGORIES,
  UNIT_SOLD,
  unitShort,
  type Category,
  type ProductView,
  type Subcategory,
} from '@/lib/order'
import { useShop } from './ShopProvider'
import { Stepper } from './Stepper'
import { BasketIcon, CloseIcon, SearchIcon } from './icons'

type Filter = 'all' | Category

function goods(n: number) {
  const m10 = n % 10
  const m100 = n % 100
  const w =
    m10 === 1 && m100 !== 11
      ? 'товар'
      : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
        ? 'товара'
        : 'товаров'
  return `${n} ${w}`
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').trim()

export function Catalog() {
  const { catalog, query, setQuery } = useShop()
  const [category, setCategory] = useState<Filter>('all')
  const [sub, setSub] = useState<'all' | Subcategory>('all')
  const [onlyInStock, setOnlyInStock] = useState(false)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: catalog.length }
    for (const p of catalog) c[p.category] = (c[p.category] ?? 0) + 1
    return c
  }, [catalog])

  const results = useMemo(() => {
    const q = norm(query)
    const words = q ? q.split(/\s+/) : []
    return catalog.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (category === 'jars' && sub !== 'all' && p.subcategory !== sub) return false
      if (onlyInStock && p.availability !== 'in_stock') return false
      if (words.length) {
        const cat = CATEGORIES.find((c) => c.value === p.category)?.label ?? ''
        const subLabel = SUBCATEGORIES.find((s) => s.value === p.subcategory)?.label ?? ''
        const hay = norm(`${p.name} ${p.description ?? ''} ${cat} ${subLabel}`)
        if (!words.every((w) => hay.includes(w))) return false
      }
      return true
    })
  }, [catalog, category, sub, onlyInStock, query])

  const filtersActive = category !== 'all' || onlyInStock || query.trim() !== ''
  const reset = () => {
    setCategory('all')
    setSub('all')
    setOnlyInStock(false)
    setQuery('')
  }

  return (
    <section id="catalog" className="scroll-mt-36 md:scroll-mt-24" aria-labelledby="catalog-title">
      <h2 id="catalog-title" className="sr-only">
        Каталог
      </h2>

      <div>
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Категории"
        >
          {[{ value: 'all' as const, label: 'Все' }, ...CATEGORIES].map((c) => {
            const active = category === c.value
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(c.value)
                  setSub('all')
                }}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap transition ${
                  active
                    ? 'border-ink bg-ink text-milk'
                    : 'border-line bg-white text-ink hover:border-ink/40'
                }`}
              >
                {c.label}
                <span className={`text-xs tabular-nums ${active ? 'text-milk/70' : 'text-ink/45'}`}>
                  {counts[c.value] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {category === 'jars' && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Подразделы баночек">
          {[{ value: 'all' as const, label: 'Все баночки' }, ...SUBCATEGORIES].map((s) => {
            const active = sub === s.value
            return (
              <button
                key={s.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSub(s.value)}
                className={`h-11 rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-cucumber text-milk'
                    : 'bg-cucumber/10 text-cucumber hover:bg-cucumber/15'
                }`}
              >
                {s.label}
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex min-h-8 flex-wrap items-center gap-2 text-[15px] text-ink/65"
          aria-live="polite"
        >
          <span>
            {results.length === catalog.length && !filtersActive
              ? `Всего ${goods(catalog.length)}`
              : `Найдено: ${results.length}`}
          </span>
          {query.trim() && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium text-ink ring-1 ring-line"
            >
              «{query.trim()}» <CloseIcon className="size-3.5" />
            </button>
          )}
        </div>
        <label className="flex h-11 shrink-0 cursor-pointer items-center gap-3 rounded-full whitespace-nowrap border border-line bg-white px-4 text-[15px] font-semibold text-ink">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="peer sr-only"
          />
          <span
            className="relative h-6 w-10 rounded-full bg-line transition peer-checked:bg-cucumber peer-focus-visible:ring-4 peer-focus-visible:ring-cucumber/25 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4"
            aria-hidden="true"
          />
          Только в наличии
        </label>
      </div>

      {results.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-[28px] border border-dashed border-line bg-white/60 px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-tomato/10 text-tomato">
            <SearchIcon className="size-7" />
          </span>
          <p className="mt-4 font-display text-2xl font-black text-ink italic">Ничего не нашлось</p>
          <p className="mt-2 max-w-sm text-ink/65">
            Попробуйте другое слово или сбросьте фильтры. Если нужного нет — спросите Светлану, она
            подскажет.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 h-12 rounded-full bg-ink px-6 text-[15px] font-semibold text-milk"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <ul className="mt-2 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-5">
          {results.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} priority={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const STATUS_STYLE = {
  in_stock: 'bg-cucumber text-milk',
  out_of_stock: 'bg-tomato text-white',
  unknown: 'bg-white/95 text-ink ring-1 ring-line',
} as const

function ProductCard({ product, priority }: { product: ProductView; priority: boolean }) {
  const { add, increment, decrement, qtyOf } = useShop()
  const qty = qtyOf(product.id)
  const out = product.availability === 'out_of_stock'

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-line/70 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_40px_-28px_rgba(35,37,31,0.55)]">
      <div className="relative aspect-square overflow-hidden bg-[#f6f0e4]">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 330px, (min-width: 768px) 33vw, (min-width: 360px) 50vw, 100vw"
            className={`object-cover transition duration-700 group-hover:scale-[1.04] ${out ? 'opacity-60 grayscale-[40%]' : ''}`}
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-ink/50">
            Фото скоро появится
          </div>
        )}
        <span
          className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[12px] font-semibold sm:top-3 sm:left-3 sm:text-[13px] ${STATUS_STYLE[product.availability]}`}
        >
          {AVAILABILITY_LABEL[product.availability]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-[16px] leading-snug font-semibold text-ink sm:text-[17px]">
          {product.name}
        </h3>
        <p className="mt-1 text-[13px] text-ink/60 sm:text-sm">
          {product.size ?? UNIT_SOLD[product.unit]}
        </p>
        <p className="mt-2 text-[17px] font-bold text-ink">
          {product.price != null ? (
            <>
              ≈ {formatRub(product.price)}
              <span className="text-sm font-medium text-ink/55"> / {unitShort(product.unit)}</span>
            </>
          ) : (
            <span className="text-[15px] font-semibold text-ink/70">Цену уточняйте</span>
          )}
        </p>

        <div className="mt-auto pt-3">
          {out ? (
            <button
              type="button"
              disabled
              className="h-11 w-full cursor-not-allowed rounded-full bg-milk text-[15px] font-semibold text-ink/45"
            >
              Нет в наличии
            </button>
          ) : qty > 0 ? (
            <Stepper
              qty={qty}
              unit={product.unit}
              name={product.name}
              onDec={() => decrement(product.id)}
              onInc={() => increment(product.id)}
            />
          ) : (
            <button
              type="button"
              onClick={() => add(product)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-milk transition hover:bg-tomato active:scale-[0.98]"
            >
              <BasketIcon className="size-[18px]" /> В корзину
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
