import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendBookingConfirmedEmail } from '@/lib/email'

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
    // Update booking status to confirmed
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({
        status: 'confirmed',
        updated_at: new Date().toISOString()
      })
      .eq('booking_token', token)
      .eq('status', 'pending') // Only confirm pending bookings
      .select()
      .single()

    if (error || !data) {
      console.error('Supabase update error:', error)
      return NextResponse.redirect(new URL('/admin/error?message=Buchung nicht gefunden oder bereits bearbeitet', request.url))
    }

    // Send confirmation email to customer via Resend
    try {
      await sendBookingConfirmedEmail(data)
      console.log('Confirmation email sent to', data.customer_email)
    } catch (emailError) {
      console.error('Email send error:', emailError)
      // Continue even if email fails
    }

    // Redirect to success page
    return NextResponse.redirect(new URL('/admin/success?action=confirmed&customer=' + encodeURIComponent(data.customer_name), request.url))

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.redirect(new URL('/admin/error?message=Fehler beim Bestätigen der Buchung', request.url))
  }
}
