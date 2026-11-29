'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'

type Availability = 'in_stock' | 'out_of_stock' | 'unknown'

export type DashboardProduct = {
  id: number | string
  name: string
  category: string
  unit: string
  size: string | null
  price: number | null
  availability: Availability
  hidden: boolean
  imageUrl: string | null
  imageAlt: string
}

const CATEGORY_LABELS: Record<string, string> = {
  jars: 'Баночки',
  jam: 'Варенье',
  vegetables: 'Овощи',
  'frozen-berries': 'Замороженные ягоды',
  forest: 'Дары леса',
  bath: 'Для бани',
  knitwear: 'Вязаные вещи',
}

const UNIT_LABELS: Record<string, string> = { jar: 'банка', kg: 'кг', pack: 'упаковка', piece: 'штука', pair: 'пара' }

const STATUSES: { value: Availability; label: string }[] = [
  { value: 'in_stock', label: 'В наличии' },
  { value: 'unknown', label: 'Уточняется' },
  { value: 'out_of_stock', label: 'Нет' },
]

type Toast = { kind: 'ok' | 'error'; text: string } | null
type Patch = Partial<Pick<DashboardProduct, 'availability' | 'hidden'>>

export function ProductDashboardClient({
  adminRoute,
  initialItems,
}: {
  adminRoute: string
  initialItems: DashboardProduct[]
}) {
  const [items, setItems] = useState(initialItems)
  const [saving, setSaving] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items
  }, [items, query])

  const stats = useMemo(
    () => ({
      total: items.length,
      inStock: items.filter((i) => i.availability === 'in_stock').length,
      out: items.filter((i) => i.availability === 'out_of_stock').length,
      hidden: items.filter((i) => i.hidden).length,
    }),
    [items],
  )

  async function update(item: DashboardProduct, patch: Patch) {
    const key = `${item.id}:${Object.keys(patch)[0]}`
    setSaving(key)
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, ...patch } : p)))
    try {
      // Payload's REST API checks the admin session cookie and access rules on the server.
      const res = await fetch(`/api/products/${item.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error(String(res.status))
      setToast({ kind: 'ok', text: 'Изменения сохранены' })
    } catch {
      setItems((prev) => prev.map((p) => (p.id === item.id ? item : p)))
      setToast({ kind: 'error', text: 'Не удалось сохранить. Проверьте интернет и попробуйте ещё раз.' })
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="gd">
      <header className="gd-head">
        <div>
          <p className="gd-eyebrow">Баночка дома</p>
          <h1 className="gd-title">Товары</h1>
          <p className="gd-sub">
            Всего: {stats.total} · В наличии: {stats.inStock} · Нет: {stats.out} · Скрыто: {stats.hidden}
          </p>
        </div>
        <div className="gd-head-actions">
          <a className="gd-btn gd-btn-primary" href={`${adminRoute}/collections/products/create`}>
            + Добавить товар
          </a>
          <a className="gd-btn" href={`${adminRoute}/collections/products?sort=_order`}>
            Порядок карточек
          </a>
          <a className="gd-btn" href={`${adminRoute}/globals/site-settings`}>
            Фото Светланы и контакты
          </a>
          <a className="gd-btn" href="/" target="_blank" rel="noreferrer">
            Открыть магазин
          </a>
          <a className="gd-btn gd-btn-ghost" href={`${adminRoute}/logout`}>
            Выйти
          </a>
        </div>
      </header>

      {items.length > 5 && (
        <input
          className="gd-search"
          type="search"
          placeholder="Найти товар по названию"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск товара"
        />
      )}

      {items.length === 0 ? (
        <div className="gd-empty">
          <p>Товаров пока нет.</p>
          <a className="gd-btn gd-btn-primary" href={`${adminRoute}/collections/products/create`}>
            + Добавить первый товар
          </a>
        </div>
      ) : (
        <ul className="gd-list">
          {visible.map((item) => (
            <li key={item.id} className={`gd-card${item.hidden ? ' is-hidden' : ''}`}>
              <div className="gd-thumb">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.imageAlt} fill sizes="88px" className="gd-img" />
                ) : (
                  <span className="gd-noimg">Нет фото</span>
                )}
              </div>
              <div className="gd-info">
                <h2 className="gd-name">{item.name}</h2>
                <p className="gd-meta">
                  {CATEGORY_LABELS[item.category] ?? item.category} · {item.size ?? UNIT_LABELS[item.unit] ?? item.unit}
                </p>
                <p className="gd-price">
                  {item.price != null ? `${item.price.toLocaleString('ru-RU')} ₽` : 'Цена не указана'}
                </p>
              </div>
              <div className="gd-controls">
                <div className="gd-seg" role="radiogroup" aria-label={`Наличие: ${item.name}`}>
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      role="radio"
                      aria-checked={item.availability === s.value}
                      disabled={saving === `${item.id}:availability`}
                      onClick={() => item.availability !== s.value && update(item, { availability: s.value })}
                      className={`gd-seg-btn gd-seg-${s.value}${item.availability === s.value ? ' is-on' : ''}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="gd-row">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!item.hidden}
                    disabled={saving === `${item.id}:hidden`}
                    onClick={() => update(item, { hidden: !item.hidden })}
                    className={`gd-switch${!item.hidden ? ' is-on' : ''}`}
                  >
                    <span className="gd-track" aria-hidden="true">
                      <span className="gd-knob" />
                    </span>
                    <span>{item.hidden ? 'Скрыт' : 'На сайте'}</span>
                  </button>
                  <a className="gd-btn gd-edit" href={`${adminRoute}/collections/products/${item.id}`}>
                    Изменить
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="gd-help">
        Цену, название, описание, фото, объём, вес, шаг количества и раздел меняйте кнопкой «Изменить», затем нажмите
        «Сохранить». Порядок карточек — кнопка «Порядок карточек»: перетаскивайте строки за значок слева.
      </p>

      <div className="gd-toast-wrap" aria-live="polite">
        {toast && <div className={`gd-toast gd-toast-${toast.kind}`}>{toast.text}</div>}
      </div>
    </div>
  )
}
