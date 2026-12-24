import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import JsonLd from '@/components/JsonLd'
import MachineDrawings from '@/components/MachineDrawings'
import ServiceArea from '@/components/ServiceArea'
import { businessSchema, pageMetadata } from '@/lib/seo'
import { getServicePage } from '@/lib/service-pages'
import { getAllServices } from '@/lib/services'

export const metadata = pageMetadata({
  title: 'Bau- & Gartengeräte mieten in Beelitz, Potsdam | Lück',
  description:
    'Alle Mietgeräte auf einen Blick: Arbeitsbühnen, Häcksler, Grabenfräse, LKW mit Kran und 9-Sitzer. Dazu Ablauf, Kaution und Storno bei Lück in Beelitz.',
  path: '/services',
})

const steps = [
  { title: 'Gerät und Termin wählen', text: 'Im Kalender auf der Geräteseite sehen Sie, an welchen Tagen das Gerät frei ist.' },
  { title: 'Anfrage senden', text: 'Wir brauchen Ihren Namen, Ihre Kontaktdaten und den Einsatzort, beim Kleinbus das Fahrtziel.' },
  { title: 'Bestätigung erhalten', text: 'Monty Lück prüft den Termin und meldet sich bei Ihnen. Mit der Bestätigung ist das Gerät für Sie reserviert.' },
  { title: 'Gerät übernehmen', text: 'Wir liefern oder Sie holen das Gerät in Fichtenwalde ab. Die Einweisung ist kostenlos.' },
]

// From the AGB (app/agb/page.tsx)
const terms = [
  { title: 'Mietdauer', text: 'Sie mieten ab einem Tag. Ein Miettag dauert 24 Stunden ab der Übergabe.' },
  { title: 'Preis und Zahlung', text: 'Den Preis erhalten Sie auf Anfrage, die Mehrwertsteuer kommt hinzu. Sie zahlen im Voraus bei der Übergabe.' },
  { title: 'Kaution', text: 'Wir können eine Kaution verlangen. Nach der ordnungsgemäßen Rückgabe bekommen Sie das Geld zurück.' },
  { title: 'Rückgabe', text: 'Geben Sie das Gerät gereinigt und pünktlich zurück. Möchten Sie es länger behalten, rufen Sie uns vorher an.' },
  { title: 'Storno', text: 'Bis 24 Stunden vor Mietbeginn ist die Absage kostenlos. Danach zahlen Sie die Hälfte, ohne Absage den vollen Mietpreis.' },
]

const container = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
const headline = 'text-2xl lg:text-3xl font-bold tracking-tight text-primary-900'

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={businessSchema()} />
      <Header />

      <main className="pt-24 min-[960px]:pt-[116px] text-secondary-600">
        <section className={`${container} pt-5 pb-12 lg:pb-16`}>
          <Breadcrumbs crumbs={[{ name: 'Start', path: '/' }, { name: 'Mietgeräte', path: '/services' }]} />
          <h1 className="mt-6 lg:mt-8 max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-primary-900 [text-wrap:balance]">
            Bau- und Gartengeräte mieten in Beelitz, Potsdam und Umgebung
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed">
            Wir vermieten Baumaschinen, Gartengeräte und Fahrzeuge an Privatleute und Betriebe. Wählen Sie ein Gerät:
            Auf jeder Seite finden Sie einen Kalender mit den freien Tagen.
          </p>

          <ul className="mt-8 border-t border-secondary-100 divide-y divide-secondary-100">
            {getAllServices().map(({ slug, machines, rentLabel }) => (
              <li key={slug}>
                <Link href={`/services/${slug}`} className="group flex items-center gap-5 sm:gap-8 py-5">
                  <span className="shrink-0 w-28 h-24 sm:w-56 sm:h-40 px-2 bg-primary-100 group-hover:bg-primary-200 rounded-xl flex items-end justify-center gap-1 transition-colors">
                    <MachineDrawings machines={machines} className={machines.length > 1 ? 'w-28' : 'w-44'} />
                  </span>
                  <span>
                    <h2 className="text-xl sm:text-2xl font-bold text-primary-900 group-hover:underline">{rentLabel}</h2>
                    <span className="block mt-1 leading-relaxed">{getServicePage(slug).summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="ablauf" className="bg-secondary-50 py-12 lg:py-16">
          <div className={container}>
            <h2 className={headline}>So läuft die Miete ab</h2>
            <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="text-3xl font-bold text-primary-700">{index + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold text-primary-900">{title}</h3>
                  <p className="mt-1 leading-relaxed">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${container} py-12 lg:py-16 grid lg:grid-cols-3 gap-6 lg:gap-12`}>
          <div>
            <h2 className={headline}>Mietbedingungen in Kürze</h2>
            <p className="mt-3">
              Alle Einzelheiten stehen in unseren{' '}
              <Link href="/agb" className="text-primary-700 underline underline-offset-2 hover:no-underline">AGB</Link>.
            </p>
          </div>
          <dl className="lg:col-span-2 divide-y divide-secondary-100">
            {terms.map(({ title, text }) => (
              <div key={title} className="py-4 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[11rem_1fr] gap-6">
                <dt className="font-semibold text-primary-900">{title}</dt>
                <dd className="mt-1 sm:mt-0 leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <ServiceArea />
      <Footer />
    </>
  )
}
