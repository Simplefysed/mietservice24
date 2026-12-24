import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/business'

// /admin is not listed here: search engines have to read its "noindex" (app/admin/layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
