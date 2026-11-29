import Image from 'next/image'
import { getCatalog, getSiteInfo } from '@/lib/catalog'
import { DEFAULT_PHONE, telHref } from '@/lib/order'
import { CartSheet } from '@/components/shop/CartSheet'
import { Catalog } from '@/components/shop/Catalog'
import { Header } from '@/components/shop/Header'
import { JarHero } from '@/components/shop/JarHero'
import { MaxContact } from '@/components/shop/MaxContact'
import { MobileCartBar } from '@/components/shop/MobileCartBar'
import { ShopProvider } from '@/components/shop/ShopProvider'
import { ChatIcon, PhoneIcon } from '@/components/shop/icons'
import { BRAND_NAME } from '@/lib/brand'

export default async function HomePage() {
  const [catalog, site] = await Promise.all([getCatalog(), getSiteInfo()])
  const phone = site.phone ?? DEFAULT_PHONE
  const vkLabel = site.vkKind === 'dialog' ? 'Написать во ВКонтакте' : 'Профиль ВКонтакте'

  return (
    <ShopProvider catalog={catalog} site={site}>
      <Header />
      <main id="top" className="mx-auto max-w-[1360px] px-4 sm:px-6">
        {/* Banner: compact so the first products are visible on a typical screen. */}
        <section
          id="hero-track"
          className="relative mt-3 overflow-hidden rounded-[28px] border border-line/80 bg-[#f6f0e4] sm:mt-5 md:grid md:h-[420px] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:rounded-[36px]"
          aria-labelledby="hero-title"
        >
          <div className="relative z-10 flex flex-col justify-center px-5 pt-5 pb-0 sm:px-8 md:py-10 md:pr-0 md:pl-12">
            <h1
              id="hero-title"
              className="font-display text-[2.3rem] leading-[0.95] font-black tracking-[-0.04em] text-ink italic min-[400px]:text-[2.6rem] sm:text-[3.4rem] md:text-[3.1rem] lg:text-[3.7rem] xl:text-[4.4rem]"
            >
              Откроешь — <br />
              <span className="text-tomato">и уже дома.</span>
            </h1>
            <p className="mt-2.5 max-w-md text-[16px] leading-snug text-ink/70 sm:mt-3 sm:text-lg">
              Хрустящие огурчики, любимое варенье и всё то, чем хочется поделиться. Светлана приготовила — вам осталось выбрать.
            </p>
            <div className="mt-4 flex items-center gap-3 sm:mt-5">
              <a
                href="#catalog"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-tomato px-6 text-[16px] font-semibold text-white shadow-[0_12px_26px_-14px_rgba(198,53,36,0.9)] transition hover:bg-tomato-deep sm:h-14 sm:px-7 sm:text-[17px]"
              >
                Выбрать вкусное
              </a>
            </div>
          </div>
          <div className="relative h-[240px] min-[400px]:h-[270px] md:h-full">
            <JarHero />
          </div>
        </section>

        <div className="mt-6 md:mt-8">
          <Catalog />
        </div>

        {/* Meet Svetlana */}
        <section
          id="about"
          className="mt-16 grid scroll-mt-28 items-center gap-6 rounded-[32px] bg-white p-5 ring-1 ring-line/70 sm:p-8 md:mt-24 md:grid-cols-[320px_1fr] md:gap-12 md:p-10"
          aria-labelledby="about-title"
        >
          {site.portrait ? (
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[28px] bg-milk md:max-w-none">
              <Image
                src={site.portrait.url}
                alt={site.portrait.alt}
                fill
                sizes="(min-width: 768px) 320px, 300px"
                className="object-cover object-[50%_20%]"
              />
            </div>
          ) : (
            <div className="mx-auto grid aspect-[4/5] w-full max-w-[300px] place-items-center rounded-[28px] bg-milk text-ink/50 md:max-w-none">
              Иллюстрация скоро появится
            </div>
          )}
          <div>
            <h2 id="about-title" className="font-display text-4xl leading-none font-black tracking-tight text-ink italic md:text-6xl">
              Знакомьтесь, <span className="text-cucumber">Светлана</span>
            </h2>
            <div className="mt-5 max-w-xl space-y-3 text-[17px] leading-relaxed text-ink/75">
              <p>
                За каждой баночкой — Светлана. Здесь её заготовки, ягоды и урожай, а ещё вязаные вещи, в которых особенно тепло.
              </p>
              <p>
                Соберите корзину и напишите ей — Светлана расскажет, что есть сейчас, и ответит на вопросы.
              </p>
            </div>
          </div>
        </section>

        {/* How to order + contacts */}
        <section id="how" className="mt-16 scroll-mt-28 md:mt-24" aria-labelledby="how-title">
          <h2 id="how-title" className="font-display text-4xl leading-none font-black tracking-tight text-ink italic md:text-5xl">
            Как заказать
          </h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
            {[
              ['Соберите корзину', 'Выберите товары и количество — список сохранится, даже если обновить страницу.'],
              ['Подготовьте сообщение', 'Нажмите «Подготовить заказ» — сайт сверит наличие и составит текст.'],
              ['Отправьте Светлане', 'Скопируйте текст и отправьте во ВКонтакте. Наличие, стоимость и получение обсудите в переписке.'],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4 rounded-[24px] bg-white p-5 ring-1 ring-line/70 md:flex-col md:p-6">
                <span className="font-display text-5xl leading-none font-black text-tomato italic">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink/65">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="contacts"
          className="mt-6 scroll-mt-28 overflow-hidden rounded-[32px] bg-cucumber px-5 py-8 text-milk sm:px-10 md:flex md:items-center md:justify-between md:gap-10 md:py-10"
          aria-labelledby="contacts-title"
        >
          <div>
            <h2 id="contacts-title" className="font-display text-3xl leading-none font-black italic md:text-4xl">
              Связаться со Светланой
            </h2>
            <a href={telHref(phone)} className="mt-2 inline-flex min-h-11 items-center text-2xl font-semibold tracking-wide hover:underline md:text-3xl">
              {phone}
            </a>
          </div>
          <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap md:mt-0">
            <a
              href={telHref(phone)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-milk px-6 text-[16px] font-semibold text-cucumber"
            >
              <PhoneIcon className="size-5" /> Позвонить
            </a>
            {site.vkUrl && (
              <a
                href={site.vkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-tomato px-6 text-[16px] font-semibold text-white"
              >
                <ChatIcon className="size-5" /> {vkLabel}
              </a>
            )}
            <MaxContact href={site.maxUrl} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-milk/50 px-6 text-[16px] font-semibold" />
          </div>
        </section>

        <footer className="flex flex-col gap-1 py-8 text-sm text-ink/55 sm:flex-row sm:justify-between">
          <p className="font-display text-base font-black text-ink italic">{BRAND_NAME}</p>
          <p>Цены ориентировочные. Наличие и итоговую стоимость подтвердит Светлана.</p>
        </footer>
      </main>

      <MobileCartBar />
      <CartSheet />
    </ShopProvider>
  )
}
