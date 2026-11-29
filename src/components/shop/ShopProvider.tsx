'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AVAILABILITY_LABEL,
  formatRub,
  MAX_QTY,
  roundQty,
  type Availability,
  type ProductView,
  type SiteInfo,
  type Unit,
} from '@/lib/order'

/** Cart entry with a snapshot of what the shopper saw when adding it. */
export type CartItem = {
  id: string
  qty: number
  name: string
  unit: Unit
  price: number | null
  availability: Availability
}

export type CartLine = CartItem & {
  product: ProductView | null
  step: number
  /** Hidden, deleted or out of stock — must be removed before ordering. */
  blocked: boolean
  blockedReason: string | null
}

export type CartChange = { id: string; text: string }

type ShopContextValue = {
  ready: boolean
  site: SiteInfo
  catalog: ProductView[]
  lines: CartLine[]
  count: number
  qtyOf: (id: string) => number
  comment: string
  setComment: (v: string) => void
  add: (product: ProductView) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  remove: (id: string) => void
  removeBlocked: () => void
  clear: () => void
  applyFresh: (fresh: ProductView[], checkedIds: string[]) => { blocked: number; changes: CartChange[] }
  changes: CartChange[]
  dismissChanges: () => void
  query: string
  setQuery: (v: string) => void
  isOpen: boolean
  open: () => void
  close: () => void
}

const ShopContext = createContext<ShopContextValue | null>(null)
const STORAGE_KEY = 'u-svetlany-cart-v1'

function priceText(p: number | null) {
  return p == null ? 'цена уточняется' : formatRub(p)
}

export function ShopProvider({
  catalog: initialCatalog,
  site,
  children,
}: {
  catalog: ProductView[]
  site: SiteInfo
  children: ReactNode
}) {
  const [catalog, setCatalog] = useState(initialCatalog)
  const [missing, setMissing] = useState<Set<string>>(new Set())
  const [items, setItems] = useState<CartItem[]>([])
  const itemsRef = useRef(items)
  itemsRef.current = items
  const [comment, setComment] = useState('')
  const [changes, setChanges] = useState<CartChange[]>([])
  const [ready, setReady] = useState(false)
  const [isOpen, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => setCatalog(initialCatalog), [initialCatalog])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[]; comment?: string }
        const safe = (parsed.items ?? []).filter(
          (i) => i && typeof i.id === 'string' && typeof i.name === 'string' && Number.isFinite(i.qty) && i.qty > 0,
        )
        setItems(safe.map((i) => ({ ...i, qty: Math.min(MAX_QTY, roundQty(i.qty)) })))
        setComment(typeof parsed.comment === 'string' ? parsed.comment.slice(0, 500) : '')
      }
    } catch {
      // Ignore corrupted storage.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, comment }))
    } catch {
      // Storage may be unavailable (private mode).
    }
  }, [items, comment, ready])

  const byId = useMemo(() => new Map(catalog.map((p) => [p.id, p])), [catalog])

  const lines = useMemo<CartLine[]>(
    () =>
      items.map((item) => {
        const product = missing.has(item.id) ? null : (byId.get(item.id) ?? null)
        const blockedReason = !product
          ? 'Товар больше не продаётся'
          : product.availability === 'out_of_stock'
            ? 'Нет в наличии'
            : null
        return {
          ...item,
          name: product?.name ?? item.name,
          unit: product?.unit ?? item.unit,
          product,
          step: product?.step ?? 1,
          blocked: blockedReason != null,
          blockedReason,
        }
      }),
    [items, byId, missing],
  )

  const stepOf = useCallback((id: string) => byId.get(id)?.step ?? 1, [byId])

  const add = useCallback((product: ProductView) => {
    if (product.availability === 'out_of_stock') return
    setItems((prev) =>
      prev.some((i) => i.id === product.id)
        ? prev
        : [
            ...prev,
            {
              id: product.id,
              qty: product.step,
              name: product.name,
              unit: product.unit,
              price: product.price,
              availability: product.availability,
            },
          ],
    )
  }, [])

  const increment = useCallback(
    (id: string) => {
      const s = stepOf(id)
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, roundQty(i.qty + s)) } : i)))
    },
    [stepOf],
  )

  const decrement = useCallback(
    (id: string) => {
      const s = stepOf(id)
      setItems((prev) =>
        prev.flatMap((i) => {
          if (i.id !== id) return [i]
          const next = roundQty(i.qty - s)
          return next < s - 1e-9 ? [] : [{ ...i, qty: next }]
        }),
      )
    },
    [stepOf],
  )

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), [])

  const removeBlocked = useCallback(() => {
    const bad = new Set(lines.filter((l) => l.blocked).map((l) => l.id))
    setItems((prev) => prev.filter((i) => !bad.has(i.id)))
  }, [lines])

  const clear = useCallback(() => {
    setItems([])
    setComment('')
    setChanges([])
  }, [])

  /** Merge a fresh database read into the cart and report what changed. */
  const applyFresh = useCallback((fresh: ProductView[], checkedIds: string[]) => {
    const freshMap = new Map(fresh.map((p) => [p.id, p]))
    const found: CartChange[] = []
    let blocked = 0
    for (const item of itemsRef.current) {
      if (!checkedIds.includes(item.id)) continue
      const p = freshMap.get(item.id)
      if (!p) {
        blocked++
        found.push({ id: item.id, text: `«${item.name}» больше не продаётся — уберите из заказа.` })
        continue
      }
      if (p.availability === 'out_of_stock') {
        blocked++
        found.push({ id: item.id, text: `«${p.name}» закончился — уберите из заказа.` })
      } else if (p.availability !== item.availability) {
        found.push({ id: item.id, text: `«${p.name}»: теперь «${AVAILABILITY_LABEL[p.availability]}».` })
      }
      if (p.price !== item.price) {
        found.push({ id: item.id, text: `«${p.name}»: цена изменилась — ${priceText(item.price)} → ${priceText(p.price)}.` })
      }
    }
    setCatalog((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]))
      for (const p of fresh) map.set(p.id, p)
      return Array.from(map.values())
    })
    setMissing((prev) => {
      const next = new Set(prev)
      for (const id of checkedIds) {
        if (freshMap.has(id)) next.delete(id)
        else next.add(id)
      }
      return next
    })
    setItems((prev) =>
      prev.map((i) => {
        const p = freshMap.get(i.id)
        if (!p) return i
        const qty = Math.max(p.step, roundQty(Math.round(i.qty / p.step) * p.step))
        return { ...i, name: p.name, unit: p.unit, price: p.price, availability: p.availability, qty }
      }),
    )
    setChanges(found)
    return { blocked, changes: found }
  }, [])

  const qtyOf = useCallback((id: string) => items.find((i) => i.id === id)?.qty ?? 0, [items])

  const value: ShopContextValue = {
    ready,
    site,
    catalog,
    lines,
    count: ready ? items.length : 0,
    qtyOf,
    comment,
    setComment,
    add,
    increment,
    decrement,
    remove,
    removeBlocked,
    clear,
    applyFresh,
    changes,
    dismissChanges: () => setChanges([]),
    query,
    setQuery,
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used inside ShopProvider')
  return ctx
}
