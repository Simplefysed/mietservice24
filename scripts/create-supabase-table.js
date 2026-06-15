const { createClient } = require('@supabase/supabase-js')

// Supabase configuration from environment — never hardcode the service-role key.
// Run with the vars set, e.g. (PowerShell):
//   $env:NEXT_PUBLIC_SUPABASE_URL="..."; $env:SUPABASE_SERVICE_ROLE_KEY="..."; node scripts/create-supabase-table.js
// NOTE: the schema is normally managed by Supabase migrations; this script is a fallback helper.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createBookingsTable() {
  console.log('Creating bookings table...')
  
  const createTableSQL = `
    -- Buchungen Tabelle erstellen
    CREATE TABLE IF NOT EXISTS public.bookings (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      service_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      location TEXT DEFAULT '',
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      booking_token TEXT UNIQUE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Row Level Security: enabled, NO anon policies. All access is server-side via
    -- the service_role client (which bypasses RLS). Also revoke table grants from
    -- the public roles so the table is neither readable nor discoverable via the anon key.
    ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.bookings FROM anon, authenticated;

    -- Indizes für Performance
    CREATE INDEX IF NOT EXISTS idx_bookings_service_date ON public.bookings(service_id, start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_bookings_token ON public.bookings(booking_token);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
  `

  try {
    const { data, error } = await supabase.rpc('exec_sql', { 
      sql: createTableSQL 
    })

    if (error) {
      console.error('Error creating table:', error)
      
      // Alternative: Try with individual queries
      console.log('Trying alternative approach...')
      
      // Just create the table first
      const { error: tableError } = await supabase
        .from('bookings')
        .select('*')
        .limit(1)
      
      if (tableError && tableError.code === 'PGRST116') {
        console.log('Table does not exist. Please create it manually in Supabase Dashboard.')
        console.log('Go to: https://supabase.com/dashboard/project/jgsvfnimowawbyyfhgnx/sql')
        console.log('Execute this SQL:')
        console.log(createTableSQL)
        return false
      }
    } else {
      console.log('Table created successfully!')
      return true
    }
  } catch (err) {
    console.error('Script error:', err)
    return false
  }
}

// Test the table after creation
async function testTable() {
  console.log('Testing table access...')
  
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('Table test failed:', error)
      return false
    } else {
      console.log('Table test successful! Found', data?.length || 0, 'records')
      return true
    }
  } catch (err) {
    console.error('Test error:', err)
    return false
  }
}

// Main execution
async function main() {
  console.log('🚀 Setting up Supabase bookings table...')
  console.log('Project:', supabaseUrl)
  
  // Test if table already exists
  const tableExists = await testTable()
  
  if (tableExists) {
    console.log('✅ Table already exists and is working!')
    return
  }
  
  // Try to create table
  const created = await createBookingsTable()
  
  if (created) {
    // Test again
    const working = await testTable()
    if (working) {
      console.log('✅ Setup complete! Bookings system should now work.')
    } else {
      console.log('❌ Table created but not accessible. Check RLS policies.')
    }
  } else {
    console.log('❌ Could not create table automatically.')
    console.log('📋 Please create it manually in Supabase Dashboard:')
    console.log('   1. Go to https://supabase.com/dashboard/project/jgsvfnimowawbyyfhgnx/sql')
    console.log('   2. Create new query')
    console.log('   3. Paste and execute the SQL from above')
  }
}

main().catch(console.error)
