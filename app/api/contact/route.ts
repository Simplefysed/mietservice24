import { NextRequest, NextResponse } from 'next/server'
import { sendContactInquiryEmail, sendContactReceivedEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const { contact } = await request.json()

    if (!contact?.name || !contact?.email) {
      return NextResponse.json({ error: 'Name und E-Mail sind erforderlich' }, { status: 400 })
    }

    await sendContactInquiryEmail(contact)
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
