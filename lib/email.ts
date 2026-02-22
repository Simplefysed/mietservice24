import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = 'Mietservice24 <info@simplefysed.com>'
const ADMIN_EMAIL = 'info@mietservice24.com'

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
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Name:</td><td style="padding: 8px 0;">${contact.name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">E-Mail:</td><td style="padding: 8px 0;"><a href="mailto:${contact.email}">${contact.email}</a></td></tr>
            ${contact.phone ? `<tr><td style="padding: 8px 0; font-weight: bold;">Telefon:</td><td style="padding: 8px 0;"><a href="tel:${contact.phone}">${contact.phone}</a></td></tr>` : ''}
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${contact.location}</td></tr>` : ''}
            ${contact.service ? `<tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td style="padding: 8px 0;">${getServiceName(contact.service)}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${contact.start_date}${contact.end_date ? ' bis ' + contact.end_date : ''}</td></tr>` : ''}
          </table>
          ${contact.message ? `
            <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-radius: 8px;">
              <strong>Nachricht:</strong>
              <p style="margin: 8px 0 0; white-space: pre-wrap;">${contact.message}</p>
            </div>
          ` : ''}
          <div style="margin-top: 24px; display: flex; gap: 12px;">
            <a href="${confirmUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Bestätigen</a>
            <a href="${cancelUrl}" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-left: 12px;">Ablehnen</a>
          </div>
          <p style="margin-top: 16px; font-size: 12px; color: #6b7280;">
            Sie können auch direkt auf diese E-Mail antworten, um ${contact.name} zu kontaktieren.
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
          <p>Hallo ${contact.name},</p>
          <p>vielen Dank für Ihre Anfrage! Wir haben diese erfolgreich erhalten und werden uns schnellstmöglich bei Ihnen melden.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Einsatzort:</td><td style="padding: 8px 0;">${contact.location}</td></tr>` : ''}
            ${serviceName ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Zeitraum:</td><td style="padding: 8px 0;">${contact.start_date}${contact.end_date ? ' bis ' + contact.end_date : ''}</td></tr>` : ''}
          </table>
          ${contact.message ? `
            <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-radius: 8px;">
              <strong>Ihre Nachricht:</strong>
              <p style="margin: 8px 0 0; white-space: pre-wrap;">${contact.message}</p>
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
  const serviceName = getServiceName(booking.service_id)
  const confirmUrl = `${baseUrl}/api/admin/confirm/${booking.booking_token}`
  const cancelUrl = `${baseUrl}/api/admin/cancel/${booking.booking_token}`

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: ADMIN_EMAIL,
    subject: `Neue Buchungsanfrage: ${serviceName} – ${booking.customer_name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e40af; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Neue Buchungsanfrage</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Kunde:</td><td style="padding: 8px 0;">${booking.customer_name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">E-Mail:</td><td style="padding: 8px 0;"><a href="mailto:${booking.customer_email}">${booking.customer_email}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Telefon:</td><td style="padding: 8px 0;"><a href="tel:${booking.customer_phone}">${booking.customer_phone}</a></td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${booking.location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${booking.start_date} bis ${booking.end_date}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${booking.start_time} – ${booking.end_time}</td></tr>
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
  const serviceName = getServiceName(booking.service_id)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Buchung bestätigt: ${serviceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #16a34a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Buchung bestätigt</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${booking.customer_name},</p>
          <p>Ihre Buchung wurde bestätigt. Hier sind die Details:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${booking.location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${booking.start_date} bis ${booking.end_date}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${booking.start_time} – ${booking.end_time}</td></tr>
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
  const serviceName = getServiceName(booking.service_id)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Ihre Anfrage wurde empfangen: ${serviceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #4a8a7a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Anfrage empfangen</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${booking.customer_name},</p>
          <p>vielen Dank für Ihre Anfrage! Wir haben diese erfolgreich erhalten und werden sie schnellstmöglich bearbeiten.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>
            ${booking.location ? `<tr><td style="padding: 8px 0; font-weight: bold;">Einsatzort:</td><td style="padding: 8px 0;">${booking.location}</td></tr>` : ''}
            <tr><td style="padding: 8px 0; font-weight: bold;">Zeitraum:</td><td style="padding: 8px 0;">${booking.start_date} bis ${booking.end_date}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Uhrzeit:</td><td style="padding: 8px 0;">${booking.start_time} – ${booking.end_time}</td></tr>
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
          <p>Hallo ${contact.name},</p>
          <p>Ihre Kontaktanfrage wurde bestätigt. Wir werden uns in Kürze bei Ihnen melden.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            ${contact.location ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Einsatzort:</td><td style="padding: 8px 0;">${contact.location}</td></tr>` : ''}
            ${serviceName ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td style="padding: 8px 0;">${serviceName}</td></tr>` : ''}
            ${contact.start_date ? `<tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Zeitraum:</td><td style="padding: 8px 0;">${contact.start_date}${contact.end_date ? ' bis ' + contact.end_date : ''}</td></tr>` : ''}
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
          <p>Hallo ${contact.name},</p>
          <p>Ihre Kontaktanfrage${serviceName ? ` für <strong>${serviceName}</strong>` : ''}${contact.location ? ` am Einsatzort ${contact.location}` : ''} wurde leider abgelehnt.</p>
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
  const serviceName = getServiceName(booking.service_id)

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.customer_email,
    subject: `Buchung storniert: ${serviceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Buchung storniert</h1>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hallo ${booking.customer_name},</p>
          <p>Ihre Buchung für <strong>${serviceName}</strong> (${booking.start_date} bis ${booking.end_date})${booking.location ? ` am Einsatzort ${booking.location}` : ''} wurde leider storniert.</p>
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
