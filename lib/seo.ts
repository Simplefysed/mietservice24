import type { Metadata } from 'next'
import { SITE_URL, business } from '@/lib/business'
import { getAllServices, type Service } from '@/lib/services'
import type { ServicePage } from '@/lib/service-pages'

// Title, description, canonical address and link preview of one page.
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: business.name,
      locale: 'de_DE',
      type: 'website',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Lück Mietservice 24 in Beelitz: Hebebühnen, Häcksler, Grabenfräse, LKW mit Kran und Kleinbus' }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

// Structured data (schema.org). Only facts that are also visible on the pages.
const businessId = `${SITE_URL}/#business`

const areaServed = [
  { '@type': 'City', name: 'Beelitz' },
  { '@type': 'City', name: 'Potsdam' },
  { '@type': 'AdministrativeArea', name: 'Landkreis Potsdam-Mittelmark' },
]

const businessNode = {
  '@type': 'LocalBusiness',
  '@id': businessId,
  name: business.name,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og.png`,
  telephone: business.phoneInternational,
  email: business.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: business.street,
    postalCode: business.zip,
    addressLocality: business.town,
    addressRegion: 'Brandenburg',
    addressCountry: 'DE',
  },
  geo: { '@type': 'GeoCoordinates', latitude: business.latitude, longitude: business.longitude },
  openingHoursSpecification: business.openingHours.map(({ days, opens, closes }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days,
    opens,
    closes,
  })),
  areaServed,
}

export interface Crumb {
  name: string
  path: string
}

const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes })

export const homeSchema = () =>
  graph(
    {
      ...businessNode,
      makesOffer: getAllServices().map(({ rentLabel, slug }) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: rentLabel, url: `${SITE_URL}/services/${slug}` },
      })),
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: business.name,
      alternateName: 'Mietservice24',
      inLanguage: 'de',
      publisher: { '@id': businessId },
    }
  )

export const businessSchema = () => graph(businessNode)

export const serviceSchema = (service: Service, page: ServicePage) =>
  graph(businessNode, {
    '@type': 'Service',
    '@id': `${SITE_URL}/services/${service.slug}#service`,
    name: service.rentLabel,
    serviceType: 'Vermietung',
    description: page.description,
    url: `${SITE_URL}/services/${service.slug}`,
    provider: { '@id': businessId },
    areaServed,
  })

export const breadcrumbSchema = (crumbs: Crumb[]) =>
  graph({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: SITE_URL + path,
    })),
  })
