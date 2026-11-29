'use client'

import { useState } from 'react'
import { ChatIcon } from './icons'

/** The future contact remains discoverable without pretending to open a chat. */
export function MaxContact({ href, className }: { href: string | null; className: string }) {
  const [expanded, setExpanded] = useState(false)
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        <ChatIcon className="size-5" /> Открыть MAX
      </a>
    )
  }
  return (
    <div className="relative">
      <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className={className}>
        <ChatIcon className="size-5" /> MAX <span className="text-sm font-normal opacity-75">Скоро</span>
      </button>
      {expanded && (
        <p role="status" className="absolute bottom-full left-0 z-20 mb-3 w-[min(18rem,calc(100vw-4rem))] rounded-2xl border border-line bg-white p-4 text-[15px] leading-relaxed text-ink shadow-xl">
          MAX скоро появится. Пока отправьте заказ во ВКонтакте или позвоните Светлане.
        </p>
      )}
    </div>
  )
}
