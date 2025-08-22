import { createClient } from '@supabase/supabase-js'
import { auth } from '@clerk/nextjs'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client with Clerk auth
export async function createServerSupabaseClient() {
  const { userId } = await auth()
  
  if (!userId) {
    throw new Error('User not authenticated')
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        'X-User-ID': userId,
      },
    },
  })
}

// Client-side Supabase client
export function createClientSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}
