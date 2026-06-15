import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = 'Mietservice24 <info@simplefysed.com>'
const ADMIN_EMAIL = 'info@mietservice24.com'

// Escape user-supplied values before interpolating them into HTML email bodies
// (and into mailto:/tel: href attributes) to prevent HTML/markup injection.
function escapeHtml(value: string | null | undefined): string {
  if (value == null) return ''
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getServiceName(serviceId: string): string {
  const serviceNames: { [key: string]: string } = {
    'lkw-mit-kran-und-kipper': 'LKW mit Kran und Kipper',
    'hebebuehnen': 'Hebebühnen',
    'grabenfraesen': 'Grabenfräsen',
    'haecksler': 'Häcksler',
    'hebebuehne': 'Hebebühne',
    'fraese': 'Fräse',
    'lkw-kran': 'LKW mit Ladekran',
    'kleinbus': 'Kleinbus (9 Sitzer)',
    'sonstiges': 'Sonstiges',
  }
  return serviceNames[serviceId] || serviceId
}

// Contact form → email to admin with confirm/cancel links
export async function sendContactInquiryEmail(contact: {
  name: string
  email: string
  phone: string
  location: string
  service: string
  start_date: string
  end_date: string
  message: string
  contact_token: string
}, baseUrl: string) {
  const confirmUrl = `${baseUrl}/api/admin/contact/confirm/${contact.contact_token}`
  const cancelUrl = `${baseUrl}/api/admin/contact/cancel/${contact.contact_token}`

  const name = escapeHtml(contact.name)
  const email = escapeHtml(contact.email)
  const phone = escapeHtml(contact.phone)
  const location = escapeHtml(contact.location)
  const serviceName = contact.service ? escapeHtml(getServiceName(contact.service)) : ''
  const startDate = escapeHtml(contact.start_date)
  const endDate = escapeHtml(contact.end_date)
  const message = escapeHtml(contact.message)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: ADMIN_EMAIL,
    replyTo: contact.email,
    subject: `Neue Kontaktanfrage von ${contact.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Neue Kontaktanfrage</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Name:</td><td style="padding: 8px 0;">${name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">E-Mail:</td><td style="padding: 8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
            ${contact.phone ? `<tr><td style="padding: 8px 0; font-weight: bold;">Telefon:</td><td style="padding: 8px 0;"><a href="tel:${phone}">${phone}</a></td></tr>` : ''}
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            ${contact.service ? `<tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${startDate}${contact.end_date ? ' bis ' + endDate : ''}</td></tr>` : ''}
          </table>
          ${contact.message ? `
            <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-radius: 8px;">
              <strong>Nachricht:</strong>
              <p style="margin: 8px 0 0; white-space: pre-wrap;">${message}</p>
            </div>
          ` : ''}
          <div style="margin-top: 24px; display: flex; gap: 12px;">
            <a href="${confirmUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Bestätigen</a>
            <a href="${cancelUrl}" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-left: 12px;">Ablehnen</a>
          </div>
          <p style="margin-top: 16px; font-size: 12px; color: #6b7280;">
            Sie können auch direkt auf diese E-Mail antworten, um ${name} zu kontaktieren.
          </p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (contact inquiry):', error)
    throw error
  }
  return data
}

// Contact inquiry received → confirmation email to customer
export async function sendContactReceivedEmail(contact: {
  name: string
  email: string
  location: string
  service: string
  start_date: string
  end_date: string
  message: string
}) {
  const serviceName = contact.service ? getServiceName(contact.service) : null

  const name = escapeHtml(contact.name)
  const location = escapeHtml(contact.location)
  const serviceNameHtml = serviceName ? escapeHtml(serviceName) : ''
  const startDate = escapeHtml(contact.start_date)
  const endDate = escapeHtml(contact.end_date)
  const message = escapeHtml(contact.message)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: contact.email,
    subject: `Ihre Anfrage wurde empfangen${serviceName ? `: ${serviceName}` : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #4a8a7a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Anfrage empfangen</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${name},</p>
          <p>vielen Dank für Ihre Anfrage! Wir haben diese erfolgreich erhalten und werden uns schnellstmöglich bei Ihnen melden.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            ${serviceName ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceNameHtml}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Zeitraum:</td><td style="padding: 8px 0;">${startDate}${contact.end_date ? ' bis ' + endDate : ''}</td></tr>` : ''}
          </table>
          ${contact.message ? `
            <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-radius: 8px;">
              <strong>Ihre Nachricht:</strong>
              <p style="margin: 8px 0 0; white-space: pre-wrap;">${message}</p>
            </div>
          ` : ''}
          <div style="margin-top: 16px; padding: 16px; background: #f0f9f6; border-radius: 8px;">
            <strong>Wie geht es weiter?</strong><br>
            Wir prüfen Ihre Anfrage und melden uns schnellstmöglich bei Ihnen.
          </div>
          <p style="margin-top: 16px;">Bei Fragen erreichen Sie uns unter:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (contact received):', error)
    throw error
  }
  return data
}

// New booking → email to admin with confirm/cancel links
export async function sendNewBookingAdminEmail(booking: {
  id: string
  service_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  location: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
  booking_token: string
  created_at: string
}, baseUrl: string) {
  const serviceName = escapeHtml(getServiceName(booking.service_id))
  const confirmUrl = `${baseUrl}/api/admin/confirm/${booking.booking_token}`
  const cancelUrl = `${baseUrl}/api/admin/cancel/${booking.booking_token}`

  const customerName = escapeHtml(booking.customer_name)
  const customerEmail = escapeHtml(booking.customer_email)
  const customerPhone = escapeHtml(booking.customer_phone)
  const location = escapeHtml(booking.location)
  const startDate = escapeHtml(booking.start_date)
  const endDate = escapeHtml(booking.end_date)
  const startTime = escapeHtml(booking.start_time)
  const endTime = escapeHtml(booking.end_time)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: ADMIN_EMAIL,
    subject: `Neue Buchungsanfrage: ${getServiceName(booking.service_id)} – ${booking.customer_name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Neue Buchungsanfrage</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Kunde:</td><td style="padding: 8px 0;">${customerName}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">E-Mail:</td><td style="padding: 8px 0;"><a href="mailto:${customerEmail}">${customerEmail}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Telefon:</td><td style="padding: 8px 0;"><a href="tel:${customerPhone}">${customerPhone}</a></td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${startDate} bis ${endDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${startTime} – ${endTime}</td></tr>
          </table>
          <div style="margin-top: 24px; display: flex; gap: 12px;">
            <a href="${confirmUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Bestätigen</a>
            <a href="${cancelUrl}" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-left: 12px;">Ablehnen</a>
          </div>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (new booking admin):', error)
    throw error
  }
  return data
}

// Booking confirmed → email to customer
export async function sendBookingConfirmedEmail(booking: {
  customer_name: string
  customer_email: string
  service_id: string
  location: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
}) {
  const serviceName = escapeHtml(getServiceName(booking.service_id))

  const customerName = escapeHtml(booking.customer_name)
  const location = escapeHtml(booking.location)
  const startDate = escapeHtml(booking.start_date)
  const endDate = escapeHtml(booking.end_date)
  const startTime = escapeHtml(booking.start_time)
  const endTime = escapeHtml(booking.end_time)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Buchung bestätigt: ${getServiceName(booking.service_id)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #16a34a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Buchung bestätigt</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${customerName},</p>
          <p>Ihre Buchung wurde bestätigt. Hier sind die Details:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${startDate} bis ${endDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${startTime} – ${endTime}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 16px; background: #f0fdf4; border-radius: 8px;">
            <strong>Abholadresse:</strong><br>
            Berliner Allee 63<br>
            14547 Beelitz/OT. Fichtenwalde
          </div>
          <p style="margin-top: 16px;">Bei Fragen erreichen Sie uns unter:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (booking confirmed):', error)
    throw error
  }
  return data
}

// Booking request received → confirmation email to customer
export async function sendBookingReceivedEmail(booking: {
  customer_name: string
  customer_email: string
  service_id: string
  location: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
}) {
  const serviceName = escapeHtml(getServiceName(booking.service_id))

  const customerName = escapeHtml(booking.customer_name)
  const location = escapeHtml(booking.location)
  const startDate = escapeHtml(booking.start_date)
  const endDate = escapeHtml(booking.end_date)
  const startTime = escapeHtml(booking.start_time)
  const endTime = escapeHtml(booking.end_time)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Ihre Anfrage wurde empfangen: ${getServiceName(booking.service_id)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #4a8a7a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Anfrage empfangen</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${customerName},</p>
          <p>vielen Dank für Ihre Anfrage! Wir haben diese erfolgreich erhalten und werden sie schnellstmöglich bearbeiten.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${startDate} bis ${endDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${startTime} – ${endTime}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 16px; background: #f0f9f6; border-radius: 8px;">
            <strong>Wie geht es weiter?</strong><br>
            Wir prüfen Ihre Anfrage und Sie erhalten in Kürze eine weitere E-Mail, sobald Ihre Buchung bestätigt oder abgelehnt wurde.
          </div>
          <p style="margin-top: 16px;">Bei Fragen erreichen Sie uns unter:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (booking received):', error)
    throw error
  }
  return data
}

// Contact confirmed → email to customer
export async function sendContactConfirmedEmail(contact: {
  name: string
  email: string
  location: string
  service: string
  start_date: string
  end_date: string
}) {
  const serviceName = contact.service ? getServiceName(contact.service) : null

  const name = escapeHtml(contact.name)
  const location = escapeHtml(contact.location)
  const serviceNameHtml = serviceName ? escapeHtml(serviceName) : ''
  const startDate = escapeHtml(contact.start_date)
  const endDate = escapeHtml(contact.end_date)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: contact.email,
    subject: `Ihre Anfrage wurde bestätigt${serviceName ? `: ${serviceName}` : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #16a34a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Anfrage bestätigt</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${name},</p>
          <p>Ihre Kontaktanfrage wurde bestätigt. Wir werden uns in Kürze bei Ihnen melden.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Einsatzort:</td><td style="padding: 8px 0;">${location}</td></tr>` : ''}
            ${serviceName ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceNameHtml}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Zeitraum:</td><td style="padding: 8px 0;">${startDate}${contact.end_date ? ' bis ' + endDate : ''}</td></tr>` : ''}
          </table>
          <p style="margin-top: 16px;">Bei Fragen erreichen Sie uns unter:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (contact confirmed):', error)
    throw error
  }
  return data
}

// Contact cancelled → email to customer
export async function sendContactCancelledEmail(contact: {
  name: string
  email: string
  service: string
  location: string
  start_date: string
  end_date: string
}) {
  const serviceName = contact.service ? getServiceName(contact.service) : null

  const name = escapeHtml(contact.name)
  const location = escapeHtml(contact.location)
  const serviceNameHtml = serviceName ? escapeHtml(serviceName) : ''

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: contact.email,
    subject: `Ihre Anfrage wurde abgelehnt${serviceName ? `: ${serviceName}` : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Anfrage abgelehnt</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${name},</p>
          <p>Ihre Kontaktanfrage${serviceName ? ` für <strong>${serviceNameHtml}</strong>` : ''}${contact.location ? ` am Einsatzort ${location}` : ''} wurde leider abgelehnt.</p>
          <p>Falls Sie Fragen haben oder eine neue Anfrage stellen möchten, kontaktieren Sie uns gerne:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (contact cancelled):', error)
    throw error
  }
  return data
}

// Booking cancelled → email to customer
export async function sendBookingCancelledEmail(booking: {
  customer_name: string
  customer_email: string
  service_id: string
  location: string
  start_date: string
  end_date: string
}) {
  const serviceName = escapeHtml(getServiceName(booking.service_id))

  const customerName = escapeHtml(booking.customer_name)
  const location = escapeHtml(booking.location)
  const startDate = escapeHtml(booking.start_date)
  const endDate = escapeHtml(booking.end_date)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Buchung storniert: ${getServiceName(booking.service_id)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Buchung storniert</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${customerName},</p>
          <p>Ihre Buchung für <strong>${serviceName}</strong> (${startDate} bis ${endDate})${booking.location ? ` am Einsatzort ${location}` : ''} wurde leider storniert.</p>
          <p>Falls Sie Fragen haben oder eine neue Buchung vornehmen möchten, kontaktieren Sie uns gerne:</p>
          <ul style="padding-left: 20px;">
            <li>Telefon: +49 (0) 33206 21 935</li>
            <li>E-Mail: <a href="mailto:info@mietservice24.com">info@mietservice24.com</a></li>
          </ul>
          <p>Mit freundlichen Grüßen,<br><strong>Lück Mietservice 24</strong></p>
        </div>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error (booking cancelled):', error)
    throw error
  }
  return data
}
