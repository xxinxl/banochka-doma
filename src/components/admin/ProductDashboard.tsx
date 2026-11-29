import type { AdminViewServerProps } from 'payload'
import { ProductDashboardClient, type DashboardProduct } from './ProductDashboardClient'
import './dashboard.css'

export async function ProductDashboard({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  if (!req.user) return null

  const { docs } = await req.payload.find({
    collection: 'products',
    depth: 1,
    limit: 500,
    overrideAccess: false,
    user: req.user,
    sort: '_order',
  })

  const items: DashboardProduct[] = docs.map((doc) => {
    const image = doc.image && typeof doc.image === 'object' ? doc.image : null
    return {
      id: doc.id,
      name: doc.name,
      category: doc.category,
      unit: doc.unit,
      price: typeof doc.price === 'number' ? doc.price : null,
      availability: doc.availability ?? 'unknown',
      size: doc.size ?? null,
      hidden: Boolean(doc.hidden),
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt ?? doc.name,
    }
  })

  return <ProductDashboardClient adminRoute={req.payload.config.routes.admin} initialItems={items} />
}
