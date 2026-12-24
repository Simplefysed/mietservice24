import 'server-only'
import { supabaseAdmin } from '@/lib/supabase-admin'

// Both forms mail an acknowledgement to whatever address is entered. Without limits anyone could use
// them to mail strangers in our name. Real traffic is a few requests a day.
const PER_CONNECTION_AND_HOUR = 5
const PER_ADDRESS_AND_DAY = 5
const PER_FORM_AND_HOUR = 15
const PER_FORM_AND_DAY = 40

const HOUR = 60 * 60 * 1000

const columns = {
  bookings: { address: 'customer_email', token: 'booking_token' },
  contact_inquiries: { address: 'email', token: 'contact_token' },
}

type FormTable = keyof typeof columns

const connections = new Map<string, number[]>()

// First barrier, without the database: stops a single sender before they use up the limits for everyone.
// Every server instance counts on its own, so this one is not exact. checkLimits() is.
export function isTooFast(request: Request): boolean {
  const hourAgo = Date.now() - HOUR
  connections.forEach((times, connection) => {
    if (times.every(time => time < hourAgo)) connections.delete(connection)
  })

  // Vercel sets this header itself, visitors cannot fake it.
  const connection = request.headers.get('x-forwarded-for') ?? ''
  const times = (connections.get(connection) ?? []).filter(time => time >= hourAgo)
  if (times.length >= PER_CONNECTION_AND_HOUR) return true

  connections.set(connection, [...times, Date.now()])
  return false
}

async function countRequests(table: FormTable, since: number, address?: string): Promise<number> {
  let query = supabaseAdmin
    .from(table)
    .select('id', { count: 'exact', head: true })
    .gte('created_at', new Date(since).toISOString())
  if (address) query = query.eq(columns[table].address, address)

  const { count, error } = await query
  // A missing table answers without an error, but also without a count.
  if (error || count === null) throw error ?? new Error(`No count for ${table}`)
  return count
}

// Save the request first, then call this: only then do parallel requests count each other.
// A request over the limit is removed again.
export async function checkLimits(table: FormTable, address: string, token: string): Promise<'ok' | 'exceeded' | 'unknown'> {
  const now = Date.now()
  try {
    const [sameAddress, lastHour, lastDay] = await Promise.all([
      countRequests(table, now - 24 * HOUR, address),
      countRequests(table, now - HOUR),
      countRequests(table, now - 24 * HOUR),
    ])
    if (sameAddress <= PER_ADDRESS_AND_DAY && lastHour <= PER_FORM_AND_HOUR && lastDay <= PER_FORM_AND_DAY) return 'ok'
  } catch (error) {
    console.error('Form limits could not be checked:', error)
    return 'unknown'
  }

  const { error } = await supabaseAdmin.from(table).delete().eq(columns[table].token, token)
  if (error) console.error('Rejected request could not be removed:', error)
  return 'exceeded'
}
