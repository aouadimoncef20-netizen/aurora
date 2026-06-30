/**
 * Supabase Client Configuration
 *
 * To connect to your Supabase project:
 * 1. Go to https://supabase.com → Create a new project (free tier is fine)
 * 2. In your project dashboard → Settings → API
 * 3. Copy the "Project URL" and "anon public" key
 * 4. Create a .env.local file in the project root with:
 *    REACT_APP_SUPABASE_URL=your_project_url
 *    REACT_APP_SUPABASE_ANON_KEY=your_anon_key
 *
 * If these env vars are not set, the app runs in "demo mode"
 * with mock data (current behavior).
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let supabase = null;

if (isConfigured) {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export { supabase, isConfigured };
export default supabase;
