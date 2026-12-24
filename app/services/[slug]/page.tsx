import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import JsonLd from '@/components/JsonLd'
import MachineDrawings from '@/components/MachineDrawings'
import MachineHeights from '@/components/MachineHeights'
import ServiceBooking from '@/components/ServiceBooking'
import { business } from '@/lib/business'
import { pageMetadata, serviceSchema } from '@/lib/seo'
import { getServicePage } from '@/lib/service-pages'
import { getAllServices, getServiceBySlug } from '@/lib/services'

type Props = { params: { slug: string } }

// The services in lib/services.ts are the only ones; every other address answers with 404.
export const dynamicParams = false

export function generateStaticParams() {
  return getAllServices().map(({ slug }) => ({ slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const { title, description } = getServicePage(params.slug)
  return pageMetadata({ title, description, path: `/services/${params.slug}` })
}

const container = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
const headline = 'text-2xl lg:text-3xl font-bold tracking-tight text-primary-900'

export default function ServiceDetailPage({ params }: Props) {
  const service = getServiceBySlug(params.slug)
  if (!service) notFound()

  const page = getServicePage(service.slug)
  const otherServices = getAllServices().filter(({ slug }) => slug !== service.slug)

  return (
    <>
      <JsonLd data={serviceSchema(service, page)} />
      <Header />

      <main className="pt-24 min-[960px]:pt-[116px] text-secondary-600">
        <section className={`${container} pt-5 pb-12 lg:pb-16`}>
          <Breadcrumbs
            crumbs={[
              { name: 'Start', path: '/' },
              { name: 'Mietgeräte', path: '/services' },
              { name: service.title, path: `/services/${service.slug}` },
            ]}
          />
          <div className="mt-6 lg:mt-8 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-primary-900 [text-wrap:balance]">
                {page.heading}
              </h1>
              <p className="mt-5 text-lg leading-relaxed">{page.intro}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href="#termin" className="px-6 py-3.5 bg-[#086c56] hover:bg-[#064d3e] rounded-[10px] text-white font-semibold transition-colors">
                  Termin wählen
                </a>
                <p>
                  {service.priceRange}:{' '}
                  <a href={business.phoneHref} className="font-semibold text-primary-900 whitespace-nowrap hover:underline">
                    {business.phone}
                  </a>
                </p>
              </div>
            </div>
            <div className="h-60 sm:h-80 px-6 bg-primary-100 rounded-2xl flex items-end justify-center gap-4 overflow-hidden">
              <MachineDrawings
                loading="eager"
                machines={service.machines}
                className={service.machines.length > 1 ? 'w-60' : 'w-64 sm:w-80'}
              />
            </div>
          </div>
        </section>

        {page.overview && (
          <>
            <div className={container}><hr className="border-secondary-100" /></div>
            <section className={`${container} py-12 lg:py-16`}>
              <h2 className={headline}>{page.overview.heading}</h2>
              {page.overview.machines.length > 1 ? (
                <MachineHeights machines={page.overview.machines} />
              ) : (
                <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
                  {page.overview.machines[0].specs.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-sm text-secondary-500">{label}</dt>
                      <dd className="mt-1 text-xl font-semibold text-primary-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          </>
        )}

        <section id="termin" className="bg-secondary-50 py-12 lg:py-16">
          <div className={container}>
            <h2 className={headline}>Termin wählen und anfragen</h2>
            <p className="mt-3 mb-8 max-w-2xl leading-relaxed">
              Tippen Sie im Kalender auf den ersten und den letzten Miettag. Monty Lück prüft Ihre Anfrage und meldet
              sich bei Ihnen. Bis 24 Stunden vor Mietbeginn stornieren Sie kostenlos.{' '}
              <Link href="/services#ablauf" className="text-primary-700 underline underline-offset-2 hover:no-underline">
                So läuft die Miete ab
              </Link>
            </p>
            <ServiceBooking serviceId={service.slug} serviceName={service.title} />
          </div>
        </section>

        <section className={`${container} py-12 lg:py-16`}>
          <h2 className={headline}>{page.uses.heading}</h2>
          <ul className="mt-8 grid md:grid-cols-3 gap-8 lg:gap-12">
            {page.uses.topics.map(({ title, text, link }) => (
              <li key={title}>
                <h3 className="text-lg font-semibold text-primary-900">{title}</h3>
                <p className="mt-1 leading-relaxed">
                  {text}{' '}
                  {link && (
                    <Link href={link.href} className="text-primary-700 underline underline-offset-2 hover:no-underline">
                      {link.label}
                    </Link>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-secondary-50 py-12 lg:py-16">
          <div className={container}>
            <h2 className={headline}>Weitere Mietgeräte</h2>
            <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {otherServices.map(({ slug, machines, rentLabel }) => (
                <li key={slug}>
                  <Link href={`/services/${slug}`} className="block font-semibold text-primary-900 hover:underline">
                    <span className="h-32 sm:h-40 mb-3 px-3 bg-primary-100 rounded-xl flex items-end justify-center gap-2">
                      <MachineDrawings machines={machines.slice(-1)} className="w-36 sm:w-44" />
                    </span>
                    {rentLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
