'use client'

import { useState } from 'react'
import { Calendar, ChevronDown, Mail, MapPin, Phone, Send, User } from 'lucide-react'
import { business, TOO_MANY_REQUESTS } from '@/lib/business'
import { getLocationLabel } from '@/lib/services'

const labelClass = 'block text-sm font-medium text-secondary-700 mb-2'
const iconClass = 'pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-500'

// Dropdown and dates without an entry get the colour of a placeholder
const tone = (value: unknown) => (value ? 'text-secondary-900' : 'text-secondary-500')

// One numbered step of the form
function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 flex items-center gap-3 text-lg font-semibold text-secondary-900">
        <span aria-hidden="true" className="shrink-0 w-8 h-8 bg-primary-700 text-white text-base rounded-full flex items-center justify-center">
          {number}
        </span>
        {title}
      </legend>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </fieldset>
  )
}

// Phones show an empty date field as a blank box, so it gets an icon. It replaces the one in Chrome, Firefox always shows its own.
function DateField(props: React.ComponentProps<'input'>) {
  return (
    <div className="relative">
      <input
        type="date"
        {...props}
        className={`form-field [&::-webkit-calendar-picker-indicator]:bg-none ${tone(props.value)}`}
      />
      <Calendar className={`${iconClass} supports-[(-moz-appearance:none)]:hidden`} />
    </div>
  )
}

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    service: '',
    startDate: '',
    endDate: '',
    message: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'limit'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            location: formData.location,
            service: formData.service,
            start_date: formData.startDate,
            end_date: formData.endDate,
            message: formData.message,
          }
        })
      })

      if (response.status === 429) {
        setSubmitStatus('limit')
        return
      }

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`)
      }

      setSubmitStatus('success')
      setFormData({
        name: '',
        email: '',
        phone: '',
        location: '',
        service: '',
        startDate: '',
        endDate: '',
        message: ''
      })
    } catch (error) {
      console.error('Contact form error:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" className="bg-secondary-50 section-padding">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10 lg:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
            Jetzt <span className="text-primary-600">anfragen</span>
          </h2>
          <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
            Haben Sie Fragen oder möchten Sie ein Gerät mieten?
            Unser Team freut sich darauf, Ihnen weiterzuhelfen und die passende Lösung für Ihr Projekt zu finden.
          </p>
        </div>

        {/* The form comes first, on large screens it stands to the right of the contact information */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-12 lg:gap-16">
          {/* Contact Form */}
          <div className="min-w-0 bg-white rounded-xl shadow-lg p-6 sm:p-8">
            <h3 className="text-2xl font-bold text-secondary-900">
              Ihre Anfrage
            </h3>
            <p className="mt-2 mb-8 text-secondary-600 [text-wrap:balance]">
              Sagen Sie uns kurz, was Sie brauchen. Monty Lück meldet sich mit Preis und Termin.
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              <Step number={1} title="Was möchten Sie mieten?">
                <div>
                  <label htmlFor="service" className={labelClass}>
                    Gerät *
                  </label>
                  <div className="relative">
                    <select
                      id="service"
                      name="service"
                      required
                      value={formData.service}
                      onChange={handleInputChange}
                      className={`form-field pr-10 appearance-none ${tone(formData.service)}`}
                    >
                      <option value="">Bitte wählen...</option>
                      <option value="haecksler">Häcksler</option>
                      <option value="hebebuehne">Hebebühne</option>
                      <option value="fraese">Fräse</option>
                      <option value="lkw-kran">LKW mit Ladekran</option>
                      <option value="kleinbus">Kleinbus (9-Sitzer)</option>
                      <option value="sonstiges">Sonstiges</option>
                    </select>
                    <ChevronDown className={iconClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="location" className={labelClass}>
                    {getLocationLabel(formData.service)} *
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleInputChange}
                    className="form-field"
                    placeholder={formData.service === 'kleinbus' ? 'z.B. Rostock' : 'z.B. 14547 Fichtenwalde'}
                  />
                </div>

                <div>
                  <label htmlFor="startDate" className={labelClass}>
                    Mietbeginn
                  </label>
                  <DateField
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <label htmlFor="endDate" className={labelClass}>
                    Mietende
                  </label>
                  <DateField
                    id="endDate"
                    name="endDate"
                    min={formData.startDate}
                    value={formData.endDate}
                    onChange={handleInputChange}
                  />
                </div>
              </Step>

              <Step number={2} title="Wie erreichen wir Sie?">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className={labelClass}>
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-field"
                    placeholder="Ihr Name"
                  />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    E-Mail *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="form-field"
                    placeholder="ihre.email@beispiel.de"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Telefon
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-field"
                    placeholder="+49 123 456789"
                  />
                </div>
              </Step>

              <Step number={3} title="Was sollen wir noch wissen?">
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="sr-only">
                    Nachricht
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleInputChange}
                    className="form-field block h-auto py-3 resize-none"
                    placeholder="Beschreiben Sie Ihr Projekt oder stellen Sie Fragen..."
                  ></textarea>
                </div>
              </Step>

              {submitStatus === 'success' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-700 text-sm font-medium">Vielen Dank für Ihre Anfrage! Wir melden uns schnellstmöglich bei Ihnen.</p>
                </div>
              )}

              {(submitStatus === 'error' || submitStatus === 'limit') && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm font-medium">
                    {submitStatus === 'limit' ? TOO_MANY_REQUESTS : 'Fehler beim Senden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns telefonisch.'}
                  </p>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Wird gesendet...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Anfrage senden
                    </>
                  )}
                </button>

                <p className="mt-4 text-xs text-secondary-500 text-center">
                  * Pflichtfelder. Ihre Daten werden vertraulich behandelt und nicht an Dritte weitergegeben.
                </p>
              </div>
            </form>
          </div>

          {/* Contact Information - the padding puts its heading on the same line as the one in the card */}
          <div className="lg:order-first lg:pt-8">
            <h3 className="text-2xl font-bold text-secondary-900 mb-8">
              Kontaktinformationen
            </h3>

            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Phone className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-secondary-900">Telefon</h4>
                  <a href={business.phoneHref} className="text-secondary-600 hover:underline">{business.phone}</a>
                  <p className="text-sm text-secondary-500">
                    {business.openingHours.map(({ label, opens, closes }) => `${label}: ${opens}–${closes}`).join(' | ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Mail className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-secondary-900">E-Mail</h4>
                  <a href={`mailto:${business.email}`} className="text-secondary-600 hover:underline">{business.email}</a>
                  <p className="text-sm text-secondary-500">Wir antworten innerhalb von 24h</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-secondary-900">Adresse</h4>
                  <p className="text-secondary-600">
                    {business.street}<br />
                    {business.zip} {business.town}, OT {business.district}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-secondary-900">Ansprechpartner</h4>
                  <p className="text-secondary-600">Monty Lück</p>
                  <p className="text-sm text-secondary-500">Ihr direkter Kontakt für alle Anfragen</p>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-12 p-6 bg-primary-50 rounded-xl">
              <h4 className="font-semibold text-secondary-900 mb-4">Schnelle Antwort garantiert</h4>
              <p className="text-secondary-600 text-sm mb-4">
                Wir verstehen, dass Zeit wichtig ist. Deshalb garantieren wir Ihnen:
              </p>
              <ul className="space-y-2 text-sm text-secondary-600">
                <li className="flex items-center">
                  <div className="shrink-0 w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                  Antwort auf Anfragen binnen 2 Stunden (Geschäftszeiten)
                </li>
                <li className="flex items-center">
                  <div className="shrink-0 w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                  Verbindliches Angebot innerhalb von 24 Stunden
                </li>
                <li className="flex items-center">
                  <div className="shrink-0 w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                  Sofortige Verfügbarkeitsprüfung
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
