'use client'

import { useShop } from './ShopProvider'
import { BasketIcon } from './icons'

/** Compact cart pill for phones; the page reserves space so it never covers content. */
export function MobileCartBar() {
  const { count, open, isOpen } = useShop()
  if (isOpen) return null
  return (
    <>
      <div className="h-20 md:hidden" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <button
          type="button"
          onClick={open}
          className="pointer-events-auto flex h-12 items-center gap-2 rounded-full bg-ink pr-2 pl-5 text-[16px] font-semibold text-milk shadow-[0_12px_28px_-10px_rgba(35,37,31,0.6)]"
        >
          <BasketIcon className="size-5" /> Корзина
          <span className="grid h-8 min-w-8 place-items-center rounded-full bg-tomato px-2 text-[15px] font-bold tabular-nums">
            {count}
          </span>
        </button>
      </div>
    </>
  )
}
