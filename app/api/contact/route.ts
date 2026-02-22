import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendContactInquiryEmail, sendContactReceivedEmail } from '@/lib/email'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const { contact } = await request.json()

    if (!contact?.name || !contact?.email) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 })
    }

    // Generate unique contact token for admin actions
    const contactToken = uuidv4()

    // Store contact inquiry in database
    const { data, error } = await supabaseAdmin
      .from('contact_inquiries')
      .insert([{
        name: contact.name,
        email: contact.email,
        phone: contact.phone || '',
        location: contact.location || '',
        service: contact.service || '',
        start_date: contact.start_date || '',
        end_date: contact.end_date || '',
        message: contact.message || '',
        contact_token: contactToken,
        status: 'pending'
      }])
      .select()
      .single()

    if (error) {
      console.error('Supabase contact insert error:', error)
      // If table doesn't exist, still send emails without DB
      if (error.code === 'PGRST205' || error.message.includes('does not exist')) {
        console.warn('contact_inquiries table does not exist. Sending emails without DB storage.')
      } else {
        return NextResponse.json({
          error: 'Fehler beim Speichern der Anfrage',
          details: error.message
        }, { status: 500 })
      }
    }

    // Determine base URL for action links
    const protocol = request.headers.get('x-forwarded-proto') || 'http'
    const host = request.headers.get('host') || 'localhost:3001'
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${protocol}://${host}`

    // Send admin notification email with accept/deny buttons
    await sendContactInquiryEmail({ ...contact, contact_token: contactToken }, baseUrl)
    console.log('Admin contact inquiry email sent successfully')

    try {
      await sendContactReceivedEmail(contact)
      console.log('Customer contact confirmation email sent')
    } catch (emailError) {
      console.error('Customer contact confirmation email error:', emailError)
      // Don't fail the response if customer email fails
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact API error:', error)
    return NextResponse.json(
      { error: 'Fehler beim Senden der Nachricht', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
