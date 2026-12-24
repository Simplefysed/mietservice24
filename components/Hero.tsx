import { ArrowRight, CheckCircle } from 'lucide-react'
import Crafter from './crafter/Crafter'
import styles from './Hero.module.css'

const benefits = [
  'Regelmäßig gewartete Geräte',
  'Individuelle Beratung',
  'Flexible Mietzeiten',
  'Mehrere Jahre Erfahrung',
]

export default function Hero() {
  return (
    <section id="home" className={styles.hero}>
      <div className={styles.frame}>
        <h1 className={styles.title}>
          <span>Geräte mieten</span>{' '}
          <span className={styles.accent}>in Brandenburg</span>
        </h1>
        <div className={styles.visual}>
          <Crafter />
        </div>
        <p className={styles.intro}>
          Willkommen bei Lück Mietservice 24. Seit mehreren Jahren Ihr zuverlässiger Partner
          für Bau- und Gartengeräte. Wir stehen für erstklassigen Service, fachkundige Beratung und hochwertige Mietgeräte.
        </p>
        <ul className={styles.benefits}>
          {benefits.map(benefit => (
            <li key={benefit}><CheckCircle aria-hidden />{benefit}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <a href="#services" className={styles.services}>
            Unsere Services <ArrowRight size={18} aria-hidden />
          </a>
          <a href="#contact" className={styles.contact}>Jetzt anfragen</a>
        </div>
      </div>
    </section>
  )
}
