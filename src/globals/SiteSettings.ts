import type { GlobalConfig, TextFieldSingleValidation } from 'payload'
import { SETTINGS_TAG, expireTags } from '../lib/revalidate'

const httpsUrl: TextFieldSingleValidation = (value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || 'Ссылка должна начинаться с https://'
  } catch {
    return 'Вставьте полную ссылку, например https://vk.com/...'
  }
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Настройки сайта',
  access: {
    read: () => true,
    update: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    afterChange: [() => expireTags([SETTINGS_TAG])],
  },
  fields: [
    {
      name: 'useUploadedIllustration',
      type: 'checkbox',
      label: 'Использовать загруженный рисованный портрет',
      defaultValue: false,
      admin: {
        description: 'Пока выключено, сайт показывает готовую иллюстрацию. Включайте только после замены портрета и аватара на рисованные изображения. Исходная фотография по умолчанию не публикуется.',
      },
    },
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      label: 'Портрет Светланы',
      admin: {
        description:
          'Рисованный портрет для блока знакомства. Показывается после включения настройки выше. Настоящее фото загружать не нужно.',
      },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Маленький портрет для шапки',
      admin: {
        description: 'Рисованный аватар. Если пусто — используется большой рисованный портрет.',
      },
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Телефон',
      admin: { description: 'Например: +7 964 101 19 37' },
    },
    {
      name: 'vkUrl',
      type: 'text',
      label: 'Ссылка на ВКонтакте',
      validate: httpsUrl,
      admin: { description: 'Ссылка на страницу или диалог. Пока пусто — кнопка не показывается.' },
    },
    {
      name: 'vkLinkKind',
      type: 'select',
      label: 'Куда ведёт ссылка ВКонтакте',
      defaultValue: 'profile',
      options: [
        { label: 'На профиль (кнопка «Открыть профиль ВКонтакте»)', value: 'profile' },
        { label: 'Сразу в диалог (кнопка «Написать во ВКонтакте»)', value: 'dialog' },
      ],
    },
    {
      name: 'maxUrl',
      type: 'text',
      label: 'Ссылка на MAX',
      validate: httpsUrl,
      admin: { description: 'Ссылка на профиль или чат в MAX. Пока пусто — видна кнопка MAX с пометкой «Скоро».' },
    },
  ],
}
