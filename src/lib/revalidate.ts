import { revalidateTag } from 'next/cache'

export const CATALOG_TAG = 'catalog'
export const SETTINGS_TAG = 'site-settings'

/**
 * Expire cached public data immediately after an admin edit.
 * Payload hooks also run in CLI contexts (seeding) where Next's cache is
 * unavailable, so failures there are ignored.
 */
export function expireTags(tags: string[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch {
      // Not running inside a Next.js request (e.g. Payload CLI).
    }
  }
}
