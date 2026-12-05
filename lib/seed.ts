import type { Channel, Category, Program, Announcement, Settings } from './types';
import { todayCairo, addDays, dayStartISO } from './time';

export const CATEGORIES: Category[] = [
  { id: 'cat-sports', key: 'sports', name_ar: 'رياضة', name_en: 'Sports', icon: 'sports_soccer', sort_order: 1 },
  { id: 'cat-movies', key: 'movies', name_ar: 'أفلام', name_en: 'Movies', icon: 'movie', sort_order: 2 },
  { id: 'cat-series', key: 'series', name_ar: 'مسلسلات', name_en: 'Series', icon: 'tv', sort_order: 3 },
  { id: 'cat-kids', key: 'kids', name_ar: 'أطفال', name_en: 'Kids', icon: 'child_care', sort_order: 4 },
];

export function seedChannels(): Channel[] {
  return Array.from({ length: 44 }, (_, i) => {
    const n = i + 1;
    return {
      id: `ch-${n}`,
      number: n,
      name_ar: `STRONG HD ${n}`,
      name_en: `STRONG HD ${n}`,
      logo_url: null,
      category_id: null,
      category_key: null,
      color: null,
      sort_order: n,
      is_active: true,
      description: null,
    };
  });
}

function cairoISO(dateStr: string, hh: number, mm: number): string {
  // Build UTC ISO for Cairo wall time. Cairo UTC+2/+3; use dayStart + offset.
  const start = new Date(dayStartISO(dateStr)).getTime();
  return new Date(start + (hh * 60 + mm) * 60000).toISOString();
}

export function seedPrograms(): Program[] {
  const today = todayCairo();
  const tomorrow = addDays(today, 1);
  const out: Program[] = [];
  const push = (ch: number, date: string, sh: number, sm: number, eh: number, em: number, title_ar: string, title_en: string, type: Program['type'], is_live = false, extra: Record<string, unknown> | null = null, desc = '') => {
    out.push({
      id: `p-${ch}-${date}-${sh}${sm}-${title_en.slice(0, 8).replace(/\W/g, '')}-${out.length}`,
      channel_id: `ch-${ch}`, channel_number: ch,
      title_ar, title_en, description: desc || null, type,
      start_at: cairoISO(date, sh, sm), end_at: cairoISO(date, eh, em),
      poster_url: null, tags: [], is_live, is_repeat: false, rating: null, extra, status: 'published',
    });
  };
  // Channel 1: sports day
  push(1, today, 8, 0, 9, 0, 'ملخص الجولة', 'Round Highlights', 'show');
  push(1, today, 9, 0, 11, 0, 'الأهلي ضد الزمالك', 'Al Ahly vs Zamalek', 'match', true, { home_team: 'الأهلي', away_team: 'الزمالك', competition: 'الدوري المصري', round: 'القمة', commentator: 'أحمد شوبير', stadium: 'استاد القاهرة' }, 'قمة الدوري المصري الممتاز في مواجهة حاسمة على صدارة الترتيب، مع تغطية تحليلية شاملة قبل وبعد صافرة النهاية.');
  push(1, today, 11, 0, 12, 0, 'الاستوديو التحليلي', 'Analysis Studio', 'show');
  push(1, today, 12, 0, 13, 30, 'مباراة: بيراميدز ضد إنبي', 'Pyramids vs Enppi', 'match');
  push(1, today, 18, 0, 20, 0, 'دوري أبطال أفريقيا', 'CAF Champions League', 'match', true, { competition: 'دوري أبطال أفريقيا' });
  push(1, today, 20, 0, 22, 0, 'الأهلي ضد الزمالك — إعادة', 'Al Ahly vs Zamalek — Replay', 'match');
  // Channel 2
  push(2, today, 8, 0, 9, 15, 'أخبار الملاعب', 'Stadium News', 'show');
  push(2, today, 9, 15, 11, 15, 'دوري أبطال أوروبا: ريال مدريد ضد سيتي', 'UEFA Champions League: Real Madrid vs City', 'match', true, { home_team: 'Real Madrid', away_team: 'Man City', competition: 'UEFA Champions League' });
  push(2, today, 11, 15, 12, 0, 'ملخص الأهداف', 'Goals Summary', 'show');
  push(2, today, 19, 0, 21, 0, 'الدوري الإنجليزي: أرسنال ضد ليفربول', 'Premier League: Arsenal vs Liverpool', 'match', true, { competition: 'Premier League' });
  // Channel 3 movies
  push(3, today, 7, 30, 9, 0, 'مطاردة منتصف الليل', 'Midnight Run', 'movie');
  push(3, today, 9, 0, 11, 0, 'ليلة في القاهرة', 'Night in Cairo', 'movie', false, { year: 2024, genre: 'دراما', language: 'العربية' }, 'فيلم درامي مصري يرصد ليلة واحدة في قلب القاهرة.');
  push(3, today, 11, 0, 13, 0, 'الطريق إلى الشمال', 'Road to the North', 'movie');
  push(3, today, 20, 0, 22, 30, 'بحر الغرام', 'Sea of Love', 'movie');
  // Channel 4 series
  push(4, today, 9, 0, 10, 0, 'حكاية شارع — ح١٤', 'Street Tale — Ep 14', 'series');
  push(4, today, 10, 0, 11, 0, 'بيت العائلة', 'Family House', 'series');
  push(4, today, 21, 0, 22, 0, 'حكاية شارع — ح١٥', 'Street Tale — Ep 15', 'series', true);
  // Channel 5 kids
  push(5, today, 9, 0, 10, 0, 'مغامرات سيف', 'Saif Adventures', 'kids');
  push(5, today, 10, 0, 11, 0, 'جزيرة الألوان', 'Colors Island', 'kids');
  push(5, today, 16, 0, 17, 0, 'مغامرات سيف — إعادة', 'Saif Adventures — Replay', 'kids');
  // Channels 6-44: light filler so EPG looks alive (2 programs each, staggered)
  const fillers: Array<[string, string, Program['type']]> = [
    ['صباح الخير', 'Good Morning', 'show'], ['برنامج الظهيرة', 'Midday Show', 'show'],
    ['فيلم المساء', 'Evening Movie', 'movie'], ['سهرة خاصة', 'Late Special', 'show'],
  ];
  for (let ch = 6; ch <= 44; ch++) {
    const off = (ch * 37) % 6; // stagger start hour 6..11
    push(ch, today, 6 + off, 0, 8 + off, 0, fillers[ch % 4][0], fillers[ch % 4][1], fillers[ch % 4][2]);
    push(ch, today, 18 + (ch % 4), 0, 20 + (ch % 4), 0, fillers[(ch + 2) % 4][0], fillers[(ch + 2) % 4][1], fillers[(ch + 2) % 4][2], ch % 5 === 0);
  }
  // Tomorrow: repeat today's pattern for ch 1-5 (so day picker works)
  const todayProgs = out.filter(p => p.start_at.startsWith(dayStartISO(today).slice(0, 10)) || true).slice(0, 20);
  for (const p of todayProgs) {
    const d = new Date(p.start_at); d.setUTCDate(d.getUTCDate() + 1);
    const e = new Date(p.end_at); e.setUTCDate(e.getUTCDate() + 1);
    out.push({ ...p, id: p.id + '-tmr', start_at: d.toISOString(), end_at: e.toISOString() });
  }
  void tomorrow;
  return out;
}

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  { id: 'ann-1', title_ar: 'المباراة النهائية الليلة', title_en: 'Final match tonight', body_ar: 'المباراة النهائية الليلة الساعة 9:00 م على القناة 3', body_en: 'Final match tonight at 9:00 PM on Channel 3', is_active: true, starts_at: null, ends_at: null },
];

export const SEED_SETTINGS: Settings = {
  network_name: 'Strong', logo_url: null, primary_color: '#E50914', secondary_color: '#031427',
  default_lang: 'ar', timezone: 'Africa/Cairo', max_hosts: 6, contact_url: null, is_active: true,
};
