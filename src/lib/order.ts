// Shared (client + server) catalog types and order-message helpers.

export type Category = 'jars' | 'jam' | 'vegetables' | 'frozen-berries' | 'forest' | 'bath' | 'knitwear'
export type Subcategory = 'pickles' | 'vegetable-preserves'
export type Unit = 'jar' | 'kg' | 'pack' | 'piece' | 'pair'
export type Availability = 'in_stock' | 'out_of_stock' | 'unknown'

export type ImageView = { url: string; alt: string; width: number; height: number }

export type ProductView = {
  id: string
  name: string
  description: string | null
  category: Category
  subcategory: Subcategory | null
  unit: Unit
  size: string | null
  step: number
  price: number | null
  availability: Availability
  image: ImageView | null
}

export type SiteInfo = {
  phone: string | null
  vkUrl: string | null
  vkKind: 'profile' | 'dialog'
  maxUrl: string | null
  portrait: ImageView | null
  avatar: ImageView | null
}

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'jars', label: 'Баночки' },
  { value: 'jam', label: 'Варенье' },
  { value: 'vegetables', label: 'Овощи' },
  { value: 'frozen-berries', label: 'Замороженные ягоды' },
  { value: 'forest', label: 'Дары леса' },
  { value: 'bath', label: 'Для бани' },
  { value: 'knitwear', label: 'Вязаные вещи' },
]

export const SUBCATEGORIES: { value: Subcategory; label: string }[] = [
  { value: 'pickles', label: 'Соления' },
  { value: 'vegetable-preserves', label: 'Овощные заготовки' },
]

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: 'В наличии',
  out_of_stock: 'Нет в наличии',
  unknown: 'Наличие уточняется',
}

const UNIT_FORMS: Record<Unit, [string, string, string]> = {
  jar: ['банка', 'банки', 'банок'],
  kg: ['кг', 'кг', 'кг'],
  pack: ['упаковка', 'упаковки', 'упаковок'],
  piece: ['штука', 'штуки', 'штук'],
  pair: ['пара', 'пары', 'пар'],
}

const UNIT_PER: Record<Unit, string> = { jar: 'банка', kg: 'кг', pack: 'упаковка', piece: 'шт.', pair: 'пара' }

export const UNIT_SOLD: Record<Unit, string> = {
  jar: 'Продаётся банками',
  kg: 'Продаётся на вес',
  pack: 'Продаётся упаковками',
  piece: 'Продаётся поштучно',
  pair: 'Продаётся парами',
}

function pluralIndex(n: number) {
  if (!Number.isInteger(n)) return 1
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 0
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 1
  return 2
}

export function formatNumber(n: number) {
  return n.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
}

export function formatRub(n: number) {
  return `${n.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₽`
}

export function formatQty(qty: number, unit: Unit) {
  const forms = UNIT_FORMS[unit] ?? UNIT_FORMS.jar
  return `${formatNumber(qty)} ${forms[pluralIndex(qty)]}`
}

export function unitShort(unit: Unit) {
  return UNIT_PER[unit] ?? ''
}

export function normalizeStep(step: number | null | undefined, unit: Unit) {
  if (!step || !Number.isFinite(step) || step <= 0) return 1
  if (unit !== 'kg') return Math.max(1, Math.round(step))
  return Math.max(0.1, Math.round(step * 10) / 10)
}

export function roundQty(q: number) {
  return Math.round(q * 100) / 100
}

export const MAX_QTY = 99

export type OrderLine = { name: string; qty: number; unit: Unit }

export function buildOrderMessage(lines: OrderLine[], comment: string) {
  const parts = [
    'Здравствуйте, Светлана! Хочу заказать:',
    ...lines.map((l) => `— ${l.name} — ${formatQty(l.qty, l.unit)}`),
  ]
  const note = comment.trim()
  if (note) parts.push('', `Комментарий: ${note}`)
  parts.push('', 'Подскажите, пожалуйста, наличие, итоговую стоимость и как можно получить заказ.')
  return parts.join('\n')
}

/** Sum of known prices; `complete` is true only when every line has a price. */
export function priceSummary(lines: { qty: number; price: number | null }[]) {
  const priced = lines.filter((l) => l.price != null)
  const known = priced.reduce((s, l) => s + (l.price as number) * l.qty, 0)
  return {
    known: Math.round(known * 100) / 100,
    pricedCount: priced.length,
    complete: lines.length > 0 && priced.length === lines.length,
  }
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export const DEFAULT_PHONE = '+7 964 101 19 37'
