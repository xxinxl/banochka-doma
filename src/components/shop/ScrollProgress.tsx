'use client'

import { useEffect, useState } from 'react'

/** Page position is visible at a glance, without covering the catalog. */
export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const distance = document.documentElement.scrollHeight - window.innerHeight
      const next = distance > 0 ? Math.max(0, Math.min(100, (window.scrollY / distance) * 100)) : 0
      setProgress((previous) => Math.abs(previous - next) > 0.05 ? next : previous)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <div role="progressbar" aria-label="Прогресс просмотра страницы" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} className="relative h-[3px] bg-line/50">
      <div className="absolute inset-y-0 left-0 bg-cucumber transition-[width] duration-100 ease-out motion-reduce:transition-none" style={{ width: `${progress}%` }} />
      <span aria-hidden="true" className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-milk bg-tomato transition-[left] duration-100 ease-out motion-reduce:transition-none" style={{ left: `clamp(6px, ${progress}%, calc(100% - 6px))` }} />
    </div>
  )
}
