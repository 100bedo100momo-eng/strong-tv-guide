#!/usr/bin/env node
/**
 * Seeds Strong TV Guide categories + 44 channels (STRONG HD 1..44) into Supabase.
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment.
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.log('Supabase env vars not set (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).');
  console.log('Local demo mode already includes full 44-channel seed data automatically.');
  process.exit(0);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const categories = [
  { key: 'sports', name_ar: 'رياضة', name_en: 'Sports', color: '#006C49', sort_order: 1 },
  { key: 'movies', name_ar: 'أفلام', name_en: 'Movies', color: '#7C3AED', sort_order: 2 },
  { key: 'series', name_ar: 'مسلسلات', name_en: 'Series', color: '#0062A1', sort_order: 3 },
  { key: 'kids', name_ar: 'أطفال', name_en: 'Kids', color: '#D97706', sort_order: 4 },
];

const channels = Array.from({ length: 44 }, (_, i) => {
  const n = i + 1;
  return {
    number: n,
    slug: `strong-hd-${n}`,
    name_en: `STRONG HD ${n}`,
    name_ar: `STRONG HD ${n}`,
    category_id: null,
    is_active: true,
    sort_order: n,
  };
});

async function main() {
  const { error: catErr } = await supabase.from('categories').upsert(categories, { onConflict: 'key' });
  if (catErr) throw catErr;
  const { error: chErr } = await supabase.from('channels').upsert(channels, { onConflict: 'number' });
  if (chErr) throw chErr;
  console.log('Seeded 4 categories and 44 channels (STRONG HD 1 .. STRONG HD 44).');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
