import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendContactCancelledEmail } from '@/lib/email'

// Next.js caches outgoing requests of GET routes, even POSTs. Without this line a second e-mail
// with the same content would be answered from the cache and never sent.
export const fetchCache = 'force-no-store'

export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  const { token } = params

  if (!token) {
    return NextResponse.json({ error: 'Token is required' }, { status: 400 })
  }

  try {
    // Update contact inquiry status to cancelled
    const { data, error } = await supabaseAdmin
      .from('contact_inquiries')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('contact_token', token)
      .in('status', ['pending', 'confirmed'])
      .select()
      .single()

    if (error || !data) {
      console.error('Supabase update error:', error)
      return NextResponse.redirect(new URL('/admin/error?message=Anfrage nicht gefunden oder bereits abgelehnt', request.url))
    }

    // Send cancellation email to customer
    try {
      await sendContactCancelledEmail(data)
      console.log('Contact cancellation email sent to', data.email)
    } catch (emailError) {
      console.error('Email send error:', emailError)
    }

    return NextResponse.redirect(new URL('/admin/success?action=cancelled&customer=' + encodeURIComponent(data.name), request.url))

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.redirect(new URL('/admin/error?message=Fehler beim Ablehnen der Anfrage', request.url))
  }
}
