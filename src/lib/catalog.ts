import { unstable_cache } from 'next/cache'
import type { Media, Product } from '@/payload-types'
import { getPayloadClient } from './payload'
import { CATALOG_TAG, SETTINGS_TAG } from './revalidate'
import { normalizeStep, type ImageView, type ProductView, type SiteInfo } from './order'
import { ILLUSTRATED_PORTRAIT } from './brand'

function toImage(media: unknown, fallbackAlt: string): ImageView | null {
  if (!media || typeof media !== 'object') return null
  const m = media as Media
  if (!m.url) return null
  return { url: m.url, alt: m.alt || fallbackAlt, width: m.width ?? 1024, height: m.height ?? 1024 }
}

export function toProductView(doc: Product): ProductView {
  return {
    id: String(doc.id),
    name: doc.name,
    description: doc.description ?? null,
    category: doc.category,
    subcategory: doc.category === 'jars' ? (doc.subcategory ?? null) : null,
    unit: doc.unit,
    size: doc.size?.trim() || null,
    step: normalizeStep(doc.step, doc.unit),
    price: typeof doc.price === 'number' ? doc.price : null,
    availability: doc.availability ?? 'unknown',
    image: toImage(doc.image, doc.name),
  }
}

/** Fresh read straight from the database (used for cart checks). */
export async function findVisibleProducts(ids?: string[]) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    overrideAccess: false,
    where: ids ? { id: { in: ids } } : undefined,
    depth: 1,
    limit: 300,
    sort: '_order',
  })
  return docs.map(toProductView)
}

/** Cached public catalog; expired by Product/Media hooks on every write. */
export const getCatalog = unstable_cache(() => findVisibleProducts(), ['catalog-v2'], {
  tags: [CATALOG_TAG],
})

export const getSiteInfo = unstable_cache(
  async (): Promise<SiteInfo> => {
    const payload = await getPayloadClient()
    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false, depth: 1 })
    // Existing CMS uploads can contain the original photograph. They are never
    // published unless the owner explicitly opts into replacement illustrations.
    // Payload refreshes the generated type when this additive field is loaded.
    const useUploaded = (settings as typeof settings & { useUploadedIllustration?: boolean }).useUploadedIllustration === true
    const portrait = (useUploaded ? toImage(settings.portrait, 'Рисованный портрет Светланы') : null) ?? ILLUSTRATED_PORTRAIT
    return {
      phone: settings.phone?.trim() || null,
      vkUrl: settings.vkUrl?.trim() || 'https://vk.ru/id1083549038',
      vkKind: settings.vkLinkKind === 'dialog' ? 'dialog' : 'profile',
      maxUrl: settings.maxUrl?.trim() || null,
      portrait,
      avatar: (useUploaded ? toImage(settings.avatar, 'Рисованный портрет Светланы') : null) ?? portrait,
    }
  },
  ['site-settings-v3-illustration'],
  { tags: [SETTINGS_TAG, CATALOG_TAG] },
)
