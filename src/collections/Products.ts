import type { Access, CollectionConfig } from 'payload'
import { CATALOG_TAG, expireTags } from '../lib/revalidate'

const isAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const PRODUCT_CATEGORIES = [
  { label: 'Баночки', value: 'jars' },
  { label: 'Варенье', value: 'jam' },
  { label: 'Овощи', value: 'vegetables' },
  { label: 'Замороженные ягоды', value: 'frozen-berries' },
  { label: 'Дары леса', value: 'forest' },
  { label: 'Для бани', value: 'bath' },
  { label: 'Вязаные вещи', value: 'knitwear' },
] as const

export const JAR_SUBCATEGORIES = [
  { label: 'Соления', value: 'pickles' },
  { label: 'Овощные заготовки', value: 'vegetable-preserves' },
] as const

export const AVAILABILITY = [
  { label: 'В наличии', value: 'in_stock' },
  { label: 'Нет в наличии', value: 'out_of_stock' },
  { label: 'Наличие уточняется', value: 'unknown' },
] as const

export const PRODUCT_UNITS = [
  { label: 'Банка', value: 'jar' },
  { label: 'Килограмм', value: 'kg' },
  { label: 'Упаковка', value: 'pack' },
  { label: 'Штука', value: 'piece' },
  { label: 'Пара', value: 'pair' },
] as const

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Товар', plural: 'Товары' },
  orderable: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['image', 'name', 'category', 'availability', 'price', 'hidden'],
    description:
      'Перетаскивайте строки за значок слева, чтобы изменить порядок карточек на сайте. Нажмите на товар, чтобы изменить его.',
  },
  access: {
    // Visitors see only products that are not hidden; the owner sees everything.
    read: ({ req }) =>
      req.user?.collection === 'admins'
        ? true
        : { or: [{ hidden: { equals: false } }, { hidden: { exists: false } }] },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        if (data.category && data.category !== 'jars') data.subcategory = null
        if (typeof data.step === 'number') {
          // Only weight goods may use fractional steps.
          data.step =
            data.unit && data.unit !== 'kg'
              ? Math.max(1, Math.round(data.step))
              : Math.max(0.1, Math.round(data.step * 10) / 10)
        }
        return data
      },
    ],
    afterChange: [() => expireTags([CATALOG_TAG])],
    afterDelete: [() => expireTags([CATALOG_TAG])],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Название', required: true, maxLength: 80 },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Фотография',
      admin: { description: 'Нажмите, чтобы выбрать или загрузить новое фото. Лучше квадратное, на светлом фоне.' },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Короткое описание',
      maxLength: 300,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          label: 'Раздел каталога',
          required: true,
          options: [...PRODUCT_CATEGORIES],
          defaultValue: 'jars',
        },
        {
          name: 'subcategory',
          type: 'select',
          label: 'Подраздел баночек',
          options: [...JAR_SUBCATEGORIES],
          admin: { condition: (data) => data?.category === 'jars' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'unit',
          type: 'select',
          label: 'Единица продажи',
          required: true,
          options: [...PRODUCT_UNITS],
          defaultValue: 'jar',
        },
        {
          name: 'step',
          type: 'number',
          label: 'Шаг количества',
          min: 0.1,
          max: 50,
          admin: {
            description: 'На сколько меняется количество кнопками «−» и «+». Пусто — 1. Дробный шаг (0,5) — только для килограммов.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'size',
          type: 'text',
          label: 'Объём или вес',
          maxLength: 40,
          admin: { description: 'Например: 0,5 л или 1 кг. Пусто — не показывается.' },
        },
        {
          name: 'price',
          type: 'number',
          label: 'Цена, ₽ за единицу',
          min: 0,
          admin: { description: 'Пусто — на сайте «Цену уточняйте».' },
        },
      ],
    },
    {
      name: 'availability',
      type: 'select',
      label: 'Наличие',
      required: true,
      defaultValue: 'unknown',
      options: [...AVAILABILITY],
      admin: { position: 'sidebar' },
    },
    {
      name: 'hidden',
      type: 'checkbox',
      label: 'Скрыть с сайта',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Товар не удаляется, просто не показывается покупателям.',
      },
    },
  ],
}
