'use server'

import { findVisibleProducts } from '@/lib/catalog'
import type { ProductView } from '@/lib/order'

export type AvailabilityResult = { ok: true; products: ProductView[] } | { ok: false; error: string }

/**
 * Re-reads the current availability and prices for the cart from the shared
 * database. Does not reserve anything.
 */
export async function checkCartAvailability(ids: unknown): Promise<AvailabilityResult> {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 100) {
    return { ok: false, error: 'Корзина пуста или слишком большая.' }
  }
  const clean = ids.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length < 64)
  if (clean.length !== ids.length) return { ok: false, error: 'Некорректные данные корзины.' }
  try {
    const products = await findVisibleProducts(clean)
    return { ok: true, products }
  } catch {
    return { ok: false, error: 'Не удалось проверить наличие. Попробуйте ещё раз.' }
  }
}
