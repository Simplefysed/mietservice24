import { business } from '@/lib/business'

const gutter = 'px-4 sm:px-6 lg:px-8'
const link = 'whitespace-nowrap text-white underline underline-offset-4 hover:no-underline'

// Address, opening hours and phone number are left out on purpose, they follow right below in the contact section or the footer.
// "wide" is for the home page: its sections start 32px further left on large screens than those of the other pages.
export default function ServiceArea({ wide = false }: { wide?: boolean }) {
  return (
    <section className={`bg-primary-700 text-white ${wide ? gutter : ''}`}>
      <div className={`max-w-7xl mx-auto ${wide ? '' : gutter} py-12 lg:py-16 grid lg:grid-cols-[2fr_3fr] gap-5 lg:gap-16`}>
        <h2 className="text-2xl lg:text-3xl font-bold tracking-tight [text-wrap:balance]">
          Mietservice für Beelitz, Potsdam und Umgebung
        </h2>
        <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-primary-100">
          <p>
            Unser Betrieb steht in Fichtenwalde, einem Ortsteil von Beelitz in Brandenburg. Von hier aus beliefern wir
            Baustellen und Gärten in Beelitz, Potsdam und im Landkreis Potsdam-Mittelmark. Den Kleinbus holen Sie bei uns ab.
          </p>
          <p>
            Ihr Einsatzort liegt weiter weg, zum Beispiel im Südwesten von Berlin?{' '}
            <a href={business.phoneHref} className={link}>Rufen Sie an</a>. Wir sagen Ihnen, ob und wann wir liefern können.
          </p>
          <p>
            <a href={business.routeHref} className={link}>Route in Google Maps planen</a>
          </p>
        </div>
      </div>
    </section>
  )
}
