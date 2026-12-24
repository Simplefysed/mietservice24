import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import ServiceArea from '@/components/ServiceArea'
import About from '@/components/About'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import { homeSchema, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Geräte mieten in Beelitz & Potsdam | Lück Mietservice 24',
  description:
    'Hebebühne, Häcksler, Grabenfräse, LKW mit Kran oder 9-Sitzer mieten: ab einem Tag bei Lück Mietservice 24 in Beelitz-Fichtenwalde, nahe Potsdam.',
  path: '/',
})

export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />
      <Header />
      <Hero />
      <Services />
      <About />
      <ServiceArea wide />
      <Contact />
      <Footer />
    </main>
  )
}
