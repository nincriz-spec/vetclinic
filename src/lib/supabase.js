import { createClient } from '@supabase/supabase-js';
import { site } from '../content/clinic.js';

/** The clinic's VETFLOW database. Null on a demo website (no keys set). */
export const supabase = site.formMode === 'vetflow'
  ? createClient(site.supabaseUrl, site.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
