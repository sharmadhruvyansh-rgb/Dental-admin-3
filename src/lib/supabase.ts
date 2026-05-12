/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only initialize if we have the required environment variables
// This prevents the entire app from crashing (white screen) if they are missing
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any as ReturnType<typeof createClient>;

if (!supabase) {
  console.warn('Supabase credentials missing. Some features will be disabled.');
}
