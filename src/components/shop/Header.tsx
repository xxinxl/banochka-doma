'use client'

import Image from 'next/image'
import { DEFAULT_PHONE, telHref } from '@/lib/order'
import { BRAND_NAME } from '@/lib/brand'
import { useShop } from './ShopProvider'
import { BasketIcon, CloseIcon, PhoneIcon, SearchIcon } from './icons'
import { ScrollProgress } from './ScrollProgress'

function SearchField({ id }: { id: string }) {
  const { query, setQuery } = useShop()
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault()
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        ;(document.activeElement as HTMLElement | null)?.blur()
      }}
    >
      <label htmlFor={id} className="sr-only">
        Поиск по товарам
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink/50" />
      <input
        id={id}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Огурчики, варенье, тёплые носки…"
        className="h-12 w-full rounded-full border border-line bg-white pr-12 pl-11 text-[16px] text-ink outline-none placeholder:text-ink/45 focus:border-cucumber focus:ring-4 focus:ring-cucumber/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink/60 hover:text-ink"
          aria-label="Очистить поиск"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </form>
  )
}

export function Header() {
  const { count, open, site } = useShop()
  const phone = site.phone ?? DEFAULT_PHONE

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-milk/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6">
        <a href="#top" className="flex h-11 min-w-0 shrink-0 items-center gap-2.5" aria-label={`${BRAND_NAME} — на главную`}>
          {site.avatar && (
            <span className="relative size-10 overflow-hidden rounded-full ring-2 ring-white">
              <Image src={site.avatar.url} alt="" fill sizes="40px" className="object-cover" />
            </span>
          )}
          <span className="font-display text-[20px] leading-[0.95] font-black tracking-tight text-ink italic sm:text-2xl">
            Баночка <span className="block text-cucumber sm:inline">дома</span>
          </span>
        </a>

        <div className="hidden flex-1 justify-center md:flex">
          <div className="w-full max-w-xl">
            <SearchField id="search-desktop" />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={telHref(phone)}
            className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-cucumber lg:flex lg:w-auto lg:gap-2 lg:px-4 lg:text-[15px] lg:font-semibold"
            aria-label={`Позвонить: ${phone}`}
          >
            <PhoneIcon className="size-5" />
            <span className="hidden lg:inline">{phone}</span>
          </a>
          <button
            type="button"
            onClick={open}
            className="relative inline-flex h-11 items-center gap-2 rounded-full bg-tomato px-4 font-semibold text-white transition hover:bg-tomato-deep"
            aria-label={`Корзина, позиций: ${count}`}
          >
            <BasketIcon className="size-5" />
            <span className="hidden sm:inline">Корзина</span>
            <span className="grid min-w-6 place-items-center rounded-full bg-white px-1.5 text-sm font-bold text-tomato tabular-nums">
              {count}
            </span>
          </button>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchField id="search-mobile" />
      </div>
      <ScrollProgress />
    </header>
  )
}
