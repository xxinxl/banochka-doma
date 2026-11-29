'use client'

import { MaxContact } from './MaxContact'

import Image from 'next/image'
import { useEffect, useRef, useState, useTransition } from 'react'
import { checkCartAvailability } from '@/app/(frontend)/actions'
import {
  AVAILABILITY_LABEL,
  buildOrderMessage,
  DEFAULT_PHONE,
  formatRub,
  priceSummary,
  telHref,
  unitShort,
} from '@/lib/order'
import { useShop, type CartLine } from './ShopProvider'
import { Stepper } from './Stepper'
import {
  AlertIcon,
  ArrowLeftIcon,
  BasketIcon,
  ChatIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  InfoIcon,
  PhoneIcon,
  TrashIcon,
} from './icons'

type Step = 'cart' | 'order'

export function CartSheet() {
  const { isOpen, close, lines } = useShop()
  const [step, setStep] = useState<Step>('cart')
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, close])

  useEffect(() => {
    if (!isOpen) setStep('cart')
  }, [isOpen])

  useEffect(() => {
    if (step === 'order' && (lines.length === 0 || lines.some((l) => l.blocked))) setStep('cart')
  }, [lines, step])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Закрыть корзину"
        onClick={close}
        className="animate-fade-in absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="animate-sheet md:animate-drawer absolute inset-x-0 bottom-0 flex max-h-[94dvh] flex-col rounded-t-[28px] bg-milk shadow-2xl outline-none md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[480px] md:rounded-l-[28px] md:rounded-tr-none"
      >
        <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-line md:hidden" aria-hidden="true" />
        {step === 'cart' ? <CartStep onNext={() => setStep('order')} /> : <OrderStep onBack={() => setStep('cart')} />}
      </div>
    </div>
  )
}

function SheetHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  const { close } = useShop()
  return (
    <div className="flex shrink-0 items-center gap-3 px-5 pt-3 pb-3 md:px-6 md:pt-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="grid size-11 place-items-center rounded-full border border-line bg-white"
          aria-label="Назад к корзине"
        >
          <ArrowLeftIcon className="size-5" />
        </button>
      )}
      <h2 id="cart-title" className="flex-1 font-display text-2xl font-black text-ink italic md:text-[28px]">
        {title}
      </h2>
      <button
        type="button"
        onClick={close}
        className="grid size-11 place-items-center rounded-full border border-line bg-white"
        aria-label="Закрыть"
      >
        <CloseIcon className="size-5" />
      </button>
    </div>
  )
}

function linePrice(l: CartLine) {
  return l.product?.price ?? l.price
}

function Totals({ lines }: { lines: CartLine[] }) {
  const s = priceSummary(lines.map((l) => ({ qty: l.qty, price: linePrice(l) })))
  if (s.complete) {
    return (
      <div className="flex items-baseline justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
        <span className="text-[15px] text-ink/70">Примерная сумма</span>
        <strong className="text-xl text-ink">≈ {formatRub(s.known)}</strong>
      </div>
    )
  }
  return (
    <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
      {s.pricedCount > 0 && (
        <p className="flex items-baseline justify-between gap-3 text-[15px] text-ink/75">
          <span>Известные цены ({s.pricedCount} из {lines.length})</span>
          <strong className="text-lg text-ink">{formatRub(s.known)}</strong>
        </p>
      )}
      <p className={`text-[15px] font-medium text-ink ${s.pricedCount > 0 ? 'mt-1' : ''}`}>
        Полную стоимость уточнит Светлана
      </p>
    </div>
  )
}

function CartStep({ onNext }: { onNext: () => void }) {
  const { lines, increment, decrement, remove, removeBlocked, comment, setComment, close, applyFresh, changes, dismissChanges } =
    useShop()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const blocked = lines.filter((l) => l.blocked)
  const active = lines.filter((l) => !l.blocked)
  const message = buildOrderMessage(active, comment)

  function prepare() {
    setError(null)
    const ids = lines.map((l) => l.id)
    startTransition(async () => {
      const res = await checkCartAvailability(ids)
      if (!res.ok) {
        setError(res.error)
        return
      }
      const result = applyFresh(res.products, ids)
      // Show the order only when nothing changed; otherwise let the shopper review first.
      if (result.blocked === 0 && result.changes.length === 0) onNext()
    })
  }

  if (lines.length === 0) {
    return (
      <>
        <SheetHeader title="Корзина" />
        <div className="flex flex-col items-center px-6 pt-6 pb-12 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-tomato/10 text-tomato">
            <BasketIcon className="size-9" />
          </span>
          <p className="mt-5 font-display text-2xl font-black text-ink italic">Пока пусто</p>
          <p className="mt-2 max-w-xs text-ink/65">Выберите баночки в каталоге — они появятся здесь.</p>
          <a
            href="#catalog"
            onClick={close}
            className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-7 text-[16px] font-semibold text-milk"
          >
            Перейти в каталог
          </a>
        </div>
      </>
    )
  }

  return (
    <>
      <SheetHeader title="Корзина" />
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4 md:px-6">
        {changes.length > 0 && (
          <div className="mb-4 rounded-2xl border border-cucumber/25 bg-cucumber/8 p-4 text-ink" role="status">
            <p className="flex items-start gap-2 font-semibold">
              <InfoIcon className="mt-0.5 size-5 shrink-0 text-cucumber" />
              Мы обновили данные корзины
            </p>
            <ul className="mt-2 space-y-1 pl-7 text-[15px] text-ink/80">
              {changes.map((c, i) => (
                <li key={`${c.id}-${i}`}>{c.text}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={dismissChanges}
              className="mt-3 ml-7 h-11 rounded-full bg-white px-4 text-[15px] font-semibold ring-1 ring-line"
            >
              Понятно
            </button>
          </div>
        )}

        {blocked.length > 0 && (
          <div className="mb-4 rounded-2xl border border-tomato/25 bg-tomato/8 p-4 text-tomato-deep" role="alert">
            <p className="flex items-start gap-2 font-semibold">
              <AlertIcon className="mt-0.5 size-5 shrink-0" />
              {blocked.length === 1 ? 'Один товар сейчас недоступен.' : 'Некоторые товары сейчас недоступны.'}
            </p>
            <p className="mt-1 pl-7 text-[15px]">Уберите их, чтобы подготовить заказ.</p>
            <button
              type="button"
              onClick={removeBlocked}
              className="mt-3 ml-7 h-11 rounded-full bg-tomato px-4 text-[15px] font-semibold text-white"
            >
              Убрать недоступные
            </button>
          </div>
        )}

        <ul className="divide-y divide-line">
          {lines.map((line) => {
            const price = linePrice(line)
            return (
              <li key={line.id} className="flex gap-3 py-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-[#f6f0e4]">
                  {line.product?.image && (
                    <Image
                      src={line.product.image.url}
                      alt={line.product.image.alt}
                      fill
                      sizes="80px"
                      className={`object-cover ${line.blocked ? 'opacity-50 grayscale' : ''}`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[16px] leading-snug font-semibold text-ink">{line.name}</p>
                      {line.blocked ? (
                        <p className="mt-0.5 text-sm font-semibold text-tomato">{line.blockedReason}</p>
                      ) : (
                        <p className="mt-0.5 text-sm text-ink/60">
                          {price != null ? `≈ ${formatRub(price)} / ${unitShort(line.unit)}` : 'Цену уточняйте'}
                          {line.product?.availability === 'unknown' && (
                            <span className="text-ink/80"> · {AVAILABILITY_LABEL.unknown.toLowerCase()}</span>
                          )}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(line.id)}
                      className="grid size-11 shrink-0 place-items-center rounded-full text-ink/50 transition hover:bg-tomato/10 hover:text-tomato"
                      aria-label={`Удалить «${line.name}»`}
                    >
                      <TrashIcon className="size-5" />
                    </button>
                  </div>
                  {!line.blocked && (
                    <div className="mt-2 flex items-center gap-3">
                      <Stepper
                        qty={line.qty}
                        unit={line.unit}
                        name={line.name}
                        tone="light"
                        className="w-44"
                        onDec={() => decrement(line.id)}
                        onInc={() => increment(line.id)}
                      />
                      {price != null && (
                        <span className="text-[15px] font-semibold text-ink tabular-nums">{formatRub(price * line.qty)}</span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        {active.length > 0 && <Totals lines={active} />}

        <label htmlFor="order-comment" className="mt-5 block text-[15px] font-semibold text-ink">
          Комментарий <span className="font-normal text-ink/55">— необязательно</span>
        </label>
        <textarea
          id="order-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 500))}
          rows={3}
          placeholder="Например: когда вам удобно связаться"
          className="mt-2 w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-[16px] outline-none placeholder:text-ink/40 focus:border-cucumber focus:ring-4 focus:ring-cucumber/15"
        />

        {active.length > 0 && (
          <details className="group mt-3 rounded-2xl bg-white ring-1 ring-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-[15px] font-semibold text-cucumber">
              Посмотреть текст сообщения
              <span className="text-xl leading-none transition group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <pre className="px-4 pb-4 font-sans text-[15px] leading-relaxed whitespace-pre-wrap text-ink/85">{message}</pre>
          </details>
        )}
      </div>

      <div className="shrink-0 border-t border-line bg-milk px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6">
        {error && (
          <p className="mb-2 text-[15px] font-medium text-tomato" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={prepare}
          disabled={pending || blocked.length > 0}
          className="flex h-14 w-full items-center justify-center rounded-full bg-tomato text-[17px] font-semibold text-white transition hover:bg-tomato-deep disabled:cursor-not-allowed disabled:bg-ink/25"
        >
          {pending ? 'Проверяем наличие и цены…' : 'Подготовить заказ'}
        </button>
        <p className="mt-2 text-center text-[13px] text-ink/55">Перед подготовкой сверим наличие и цены с магазином</p>
      </div>
    </>
  )
}

function OrderStep({ onBack }: { onBack: () => void }) {
  const { lines, comment, site, clear, close } = useShop()
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [confirmClear, setConfirmClear] = useState(false)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const message = buildOrderMessage(lines, comment)
  const phone = site.phone ?? DEFAULT_PHONE
  const vkLabel = site.vkKind === 'dialog' ? 'Написать во ВКонтакте' : 'Открыть профиль ВКонтакте'

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText(message)
      setCopy('copied')
      return
    } catch {
      // Fall back to selecting the text.
    }
    const el = textRef.current
    let ok = false
    if (el) {
      el.focus()
      el.select()
      el.setSelectionRange(0, message.length)
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
    }
    setCopy(ok ? 'copied' : 'manual')
  }

  return (
    <>
      <SheetHeader title="Сообщение готово" onBack={onBack} />
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-6">
        <p className="rounded-2xl bg-white px-4 py-3 text-[15px] text-ink/80 ring-1 ring-line">
          Скопируйте список, откройте переписку, вставьте его и отправьте.
        </p>

        <label htmlFor="order-text" className="mt-4 block text-[15px] font-semibold text-ink">
          Текст для Светланы
        </label>
        <textarea
          id="order-text"
          ref={textRef}
          readOnly
          value={message}
          rows={Math.min(14, message.split('\n').length + 1)}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-[16px] leading-relaxed text-ink outline-none select-text focus:border-cucumber"
        />

        <button
          type="button"
          onClick={copyOrder}
          className={`mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold transition ${
            copy === 'copied' ? 'bg-cucumber text-milk' : 'bg-ink text-milk hover:bg-ink/90'
          }`}
        >
          {copy === 'copied' ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
          {copy === 'copied' ? 'Список скопирован' : '1. Скопировать заказ'}
        </button>
        <div aria-live="polite">
          {copy === 'copied' && (
            <p className="animate-fade-in mt-2 text-center text-[15px] text-cucumber">
              Теперь откройте переписку, вставьте список и отправьте.
            </p>
          )}
          {copy === 'manual' && (
            <p className="animate-fade-in mt-2 rounded-2xl bg-white px-4 py-3 text-[15px] text-ink ring-1 ring-line">
              Не получилось скопировать автоматически. Текст выше выделен — нажмите на него и удерживайте, затем
              выберите «Копировать».
            </p>
          )}
        </div>

        <div className="mt-3 grid gap-3">
          {site.vkUrl && (
            <a
              href={site.vkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-tomato text-[17px] font-semibold text-white transition hover:bg-tomato-deep"
            >
              <ChatIcon className="size-5" /> 2. {vkLabel}
            </a>
          )}
          <MaxContact href={site.maxUrl} className="flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-white text-[17px] font-semibold text-ink" />
          <a
            href={telHref(phone)}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-white text-[16px] font-semibold text-ink"
          >
            <PhoneIcon className="size-5" /> Позвонить: {phone}
          </a>
        </div>

        {site.vkUrl && site.vkKind === 'profile' && (
          <p className="mt-3 text-[14px] leading-relaxed text-ink/65">
            Ссылка откроет профиль Светланы. Нажмите там «Написать сообщение» и вставьте список.
          </p>
        )}
        <p className="mt-3 text-[14px] leading-relaxed text-ink/65">
          Сообщение отправляете вы сами. Подготовка списка не резервирует товар — наличие, итоговую стоимость и
          способ получения Светлана подтвердит в переписке.
        </p>

        <div className="mt-5 border-t border-line pt-4">
          {confirmClear ? (
            <div className="flex flex-wrap items-center gap-2 text-[15px]">
              <span>Очистить корзину?</span>
              <button
                type="button"
                onClick={() => {
                  clear()
                  close()
                }}
                className="h-11 rounded-full bg-tomato px-4 font-semibold text-white"
              >
                Да, очистить
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-11 rounded-full border border-line bg-white px-4 font-semibold"
              >
                Нет
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="h-11 text-[15px] text-ink/60 underline underline-offset-4"
            >
              Уже отправили? Очистить корзину
            </button>
          )}
        </div>
      </div>
    </>
  )
}
