import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { breadcrumbSchema, type Crumb } from '@/lib/seo'

// Path to the current page, visible and as structured data. The last entry is the page itself.
export default function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const current = crumbs[crumbs.length - 1]

  return (
    <nav aria-label="Sie sind hier" className="text-sm">
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <ol className="flex flex-wrap items-center">
        {crumbs.slice(0, -1).map(({ name, path }) => (
          <li key={path} className="after:content-['/'] after:mx-2 after:text-secondary-500">
            <Link href={path} className="py-2 text-primary-700 hover:underline">{name}</Link>
          </li>
        ))}
        <li aria-current="page" className="text-secondary-600">{current.name}</li>
      </ol>
    </nav>
  )
}
