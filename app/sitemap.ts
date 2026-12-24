import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/business'
import { getAllServices } from '@/lib/services'

// Google ignores priority and changeFrequency, and lastModified only helps if it is exact.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/services', ...getAllServices().map(({ slug }) => `/services/${slug}`)]
  return paths.map(path => ({ url: SITE_URL + path }))
}
