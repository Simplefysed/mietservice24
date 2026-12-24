import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendContactInquiryEmail, sendContactReceivedEmail, serviceNames } from '@/lib/email'
import { checkLimits, isTooFast } from '@/lib/form-limits'
import { TOO_MANY_REQUESTS } from '@/lib/business'
import { v4 as uuidv4 } from 'uuid'

// Dates come from the contact form's native date inputs (YYYY-MM-DD) and are
// optional. Accept an empty string or an ISO date.
const optionalIsoDate = z
  .union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
  .optional()
  .default('')

const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().email().max(320),
  phone: z.string().trim().max(50).optional().default(''),
  location: z.string().trim().max(300).optional().default(''),
  service: z.enum(['', ...Object.keys(serviceNames)]).optional().default(''),
  start_date: optionalIsoDate,
  end_date: optionalIsoDate,
  message: z.string().trim().max(5000).optional().default(''),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = contactSchema.safeParse(body?.contact)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 })
    }

    if (isTooFast(request)) {
      return NextResponse.json({ error: TOO_MANY_REQUESTS }, { status: 429 })
    }

    const contact = parsed.data
    const contactToken = uuidv4()

    // Store contact inquiry in database.
    const { error } = await supabaseAdmin.from('contact_inquiries').insert([
      {
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        location: contact.location,
        service: contact.service,
        start_date: contact.start_date,
        end_date: contact.end_date,
        message: contact.message,
        contact_token: contactToken,
        status: 'pending',
      },
    ])

    if (error) {
      console.error('Supabase contact insert error:', error)
      return NextResponse.json({ error: 'Fehler beim Speichern der Anfrage' }, { status: 500 })
    }

    const limits = await checkLimits('contact_inquiries', contact.email, contactToken)
    if (limits === 'exceeded') {
      return NextResponse.json({ error: TOO_MANY_REQUESTS }, { status: 429 })
    }

    // Determine base URL for admin action links.
    const protocol = request.headers.get('x-forwarded-proto') || 'http'
    const host = request.headers.get('host') || 'localhost:3001'
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${protocol}://${host}`

    // Notify admin (with accept/deny links).
    try {
      await sendContactInquiryEmail({ ...contact, contact_token: contactToken }, baseUrl)
    } catch (emailError) {
      console.error('Admin contact email error:', emailError)
    }

    // Acknowledge to the customer, but send no mail to an unchecked address while the limits cannot be checked.
    if (limits === 'ok') {
      try {
        await sendContactReceivedEmail(contact)
      } catch (emailError) {
        console.error('Customer contact email error:', emailError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact API error:', error)
    return NextResponse.json({ error: 'Fehler beim Senden der Nachricht' }, { status: 500 })
  }
}
