import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendNewBookingAdminEmail, sendBookingReceivedEmail } from '@/lib/email'
import { checkLimits, isTooFast } from '@/lib/form-limits'
import { getAllServices } from '@/lib/services'
import { TOO_MANY_REQUESTS } from '@/lib/business'
import { v4 as uuidv4 } from 'uuid'

// Convert German date format (DD-MM-YYYY) to ISO format (YYYY-MM-DD)
function convertGermanDateToISO(germanDate: string): string {
  const [day, month, year] = germanDate.split('-')
  return `${year}-${month}-${day}`
}

// Convert ISO date format (YYYY-MM-DD) to German format (DD-MM-YYYY)
function convertISOToGermanDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}-${month}-${year}`
}

const germanDate = z.string().regex(/^\d{2}-\d{2}-\d{4}$/, 'Expected DD-MM-YYYY')
const timeOfDay = z.string().regex(/^\d{2}:\d{2}$/, 'Expected HH:MM')

// Only non-PII columns are ever returned to the (public) calendar.
const PUBLIC_BOOKING_COLUMNS = 'id, service_id, status, start_date, end_date'

// POST body validation. Strips any extra/unexpected fields.
const createBookingSchema = z.object({
  service_id: z.enum(getAllServices().map(({ slug }) => slug)),
  customer_name: z.string().trim().min(1).max(200),
  customer_email: z.string().trim().toLowerCase().email().max(320),
  customer_phone: z.string().trim().min(1).max(50),
  location: z.string().trim().max(300).optional().default(''),
  start_date: germanDate,
  end_date: germanDate,
  start_time: timeOfDay,
  end_time: timeOfDay,
})

// GET: Fetch confirmed bookings for a service and date range (availability only).
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const query = z
      .object({
        service_id: z.string().trim().min(1).max(100),
        start_date: germanDate.optional(),
        end_date: germanDate.optional(),
      })
      .safeParse({
        service_id: searchParams.get('service_id') ?? undefined,
        start_date: searchParams.get('start_date') ?? undefined,
        end_date: searchParams.get('end_date') ?? undefined,
      })

    if (!query.success) {
      return NextResponse.json({ error: 'Invalid query parameters' }, { status: 400 })
    }

    const { service_id, start_date, end_date } = query.data

    let dbQuery = supabaseAdmin
      .from('bookings')
      .select(PUBLIC_BOOKING_COLUMNS)
      .eq('service_id', service_id)
      .eq('status', 'confirmed')
      .limit(200)

    if (start_date) {
      dbQuery = dbQuery.gte('start_date', convertGermanDateToISO(start_date))
    }
    if (end_date) {
      dbQuery = dbQuery.lte('end_date', convertGermanDateToISO(end_date))
    }

    const { data, error } = await dbQuery

    if (error) {
      console.error('Supabase GET bookings error:', error)
      return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
    }

    // Convert dates back to German format for the frontend.
    const bookings = (data ?? []).map((booking) => ({
      ...booking,
      start_date: convertISOToGermanDate(booking.start_date),
      end_date: convertISOToGermanDate(booking.end_date),
    }))

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('API GET bookings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Create a new booking (status 'pending', awaiting admin confirmation).
export async function POST(request: NextRequest) {
  try {
    const parsed = createBookingSchema.safeParse(await request.json())

    if (!parsed.success) {
      return NextResponse.json({ error: 'Ungültige Eingaben' }, { status: 400 })
    }

    if (isTooFast(request)) {
      return NextResponse.json({ error: TOO_MANY_REQUESTS }, { status: 429 })
    }

    const input = parsed.data
    const bookingToken = uuidv4()

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .insert([
        {
          service_id: input.service_id,
          customer_name: input.customer_name,
          customer_email: input.customer_email,
          customer_phone: input.customer_phone,
          location: input.location,
          start_date: convertGermanDateToISO(input.start_date),
          end_date: convertGermanDateToISO(input.end_date),
          start_time: input.start_time,
          end_time: input.end_time,
          booking_token: bookingToken,
          status: 'pending',
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Supabase POST booking error:', error)
      return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
    }

    const limits = await checkLimits('bookings', input.customer_email, bookingToken)
    if (limits === 'exceeded') {
      return NextResponse.json({ error: TOO_MANY_REQUESTS }, { status: 429 })
    }

    // Notify admin (with confirm/cancel links) and acknowledge to the customer.
    const protocol = request.headers.get('x-forwarded-proto') || 'http'
    const host = request.headers.get('host') || 'localhost:3001'
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${protocol}://${host}`

    try {
      await sendNewBookingAdminEmail(data, baseUrl)
    } catch (emailError) {
      console.error('Admin booking email error:', emailError)
      // Don't fail the booking if email fails.
    }

    // No mail to an unchecked address while the limits cannot be checked.
    if (limits === 'ok') {
      try {
        await sendBookingReceivedEmail(data)
      } catch (emailError) {
        console.error('Customer booking email error:', emailError)
        // Don't fail the booking if email fails.
      }
    }

    // Never return the row: whoever knows its booking_token can confirm or cancel the booking.
    return NextResponse.json({
      success: true,
      message: 'Buchung erfolgreich erstellt. Sie erhalten eine Bestätigung per E-Mail.',
    })
  } catch (error) {
    console.error('API POST booking error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
