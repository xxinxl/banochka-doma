import type { CollectionConfig } from 'payload'

import { createFolderField, createTagField } from 'payload'
import { CATALOG_TAG, SETTINGS_TAG, expireTags } from '../lib/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Фото', plural: 'Фотографии' },
  access: {
    read: () => true,
  },
  hooks: {
    // Product photos and the portrait are rendered on cached public pages.
    afterChange: [() => expireTags([CATALOG_TAG, SETTINGS_TAG])],
    afterDelete: [() => expireTags([CATALOG_TAG, SETTINGS_TAG])],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Что на фото',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    // Media read access is unconditionally public.
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
  },
}
