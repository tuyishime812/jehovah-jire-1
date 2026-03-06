import { createClient } from '@supabase/supabase-js';

// TODO: Replace with your actual Supabase credentials
// Get from: https://app.supabase.com > Project Settings > API
const supabaseUrl = "https://your-project-id.supabase.co";
const supabaseAnonKey = "your-anon-key";

const isPlaceholder = supabaseUrl.includes('your-project-id') || supabaseAnonKey === 'your-anon-key';

if (isPlaceholder) {
  console.warn('⚠️ Supabase not configured. Update src/supabase.js with your credentials.');
}

const supabase = isPlaceholder ? null : createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
