import { createClient } from '@supabase/supabase-js'

// Public (anon) client for any client-side use. Safe to import from client
// components — it only ever carries the publishable anon key.
// The service-role client lives in `lib/supabase-admin.ts` (server-only) so the
// service key can never be bundled into client JavaScript.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Booking types
export interface Booking {
  id: string
  service_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
  status: 'pending' | 'confirmed' | 'cancelled'
  booking_token: string
  created_at: string
  updated_at: string
}

export interface CreateBookingData {
  service_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  location: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
}

export interface ContactInquiry {
  id: string
  name: string
  email: string
  phone: string
  location: string
  service: string
  start_date: string
  end_date: string
  message: string
  status: 'pending' | 'confirmed' | 'cancelled'
  contact_token: string
  created_at: string
  updated_at: string
}
