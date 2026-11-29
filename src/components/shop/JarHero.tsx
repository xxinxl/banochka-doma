import Image from 'next/image'

/** A generous product image, with no moving objects competing with shopping. */
export function JarHero() {
  return (
    <div className="relative h-full w-full">
      <Image
        src="/images/jar-static.webp"
        alt="Баночка огурцов с укропом и чесноком"
        fill
        priority
        unoptimized
        sizes="(min-width: 768px) 680px, 100vw"
        className="object-contain"
      />
    </div>
  )
}
