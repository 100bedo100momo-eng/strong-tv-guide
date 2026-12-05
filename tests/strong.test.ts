import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, seedChannels, seedPrograms } from '../lib/seed';
import { parseQuickAdd, normalizeDigits, toISO } from '../lib/quickadd';
import { normalizeArabic, matchesQuery } from '../lib/normalize';
import { findOverlaps, findGaps, getNowAndNext, suggestStart, shiftPrograms } from '../lib/schedule';
import { formatTime, formatRange, dayStartISO, addDays } from '../lib/time';
import { ar, en } from '../lib/i18n';
import type { Program } from '../lib/types';

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git', 'tests'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|css|sql|json)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('Strong TV Guide — Hard Domain Constraints', () => {
  it('seeds exactly 44 channels named STRONG HD 1 .. STRONG HD 44 in order, unassigned initially', () => {
    const channels = seedChannels();
    expect(channels).toHaveLength(44);
    channels.forEach((ch, idx) => {
      const n = idx + 1;
      expect(ch.number).toBe(n);
      expect(ch.name_en).toBe(`STRONG HD ${n}`);
      expect(ch.name_ar).toBe(`STRONG HD ${n}`);
      expect(ch.category_id).toBeNull();
      expect(ch.category_key).toBeNull();
      expect(ch.is_active).toBe(true);
    });
  });

  it('has only Sports, Movies, Series, Kids categories and NO News category anywhere', () => {
    expect(CATEGORIES.map(c => c.key)).toEqual(['sports', 'movies', 'series', 'kids']);
    expect(Object.keys(ar)).not.toContain('news');
    expect(Object.keys(en)).not.toContain('news');
  });

  it('enforces schedule-only constraint: zero streaming/video/watch-now elements or labels in source', () => {
    const root = path.resolve(__dirname, '..');
    const files = walkFiles(path.join(root, 'app')).concat(walkFiles(path.join(root, 'components')), walkFiles(path.join(root, 'lib')));
    const forbidden = [
      /<video\b/i,
      /watch\s+now/i,
      /شاهد\s*الآن/,
      /تشغيل\s*البث/,
      /\.m3u8\b/i,
      /hls\.js/i,
      /stream_url/i,
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      for (const pattern of forbidden) {
        expect(content, `Forbidden streaming pattern ${pattern} in ${file}`).not.toMatch(pattern);
      }
    }
  });
});

describe('Time & Timezone (Africa/Cairo 12h)', () => {
  it('formats UTC timestamps in Africa/Cairo 12-hour format for Arabic and English', () => {
    // 2026-12-05 19:00 UTC = 21:00 Africa/Cairo (UTC+2 in winter) = 9:00 م / 9:00 PM
    expect(formatTime('2026-12-05T19:00:00.000Z', 'ar')).toBe('9:00 م');
    expect(formatTime('2026-12-05T19:00:00.000Z', 'en')).toBe('9:00 PM');
    expect(formatRange('2026-12-05T19:00:00.000Z', '2026-12-05T21:00:00.000Z', 'ar')).toBe('9:00 م - 11:00 م');
  });

  it('computes Cairo start-of-day UTC instant accurately', () => {
    const start = dayStartISO('2026-12-05');
    expect(start).toBe('2026-12-04T22:00:00.000Z');
    expect(addDays('2026-12-05', 1)).toBe('2026-12-06');
  });
});

describe('Quick-Add Parser', () => {
  it('parses 24h, 12h AM/PM, Arabic ص/م, Arabic-Indic digits, and overnight ranges', () => {
    expect(normalizeDigits('٢١:٣٠')).toBe('21:30');
    const lines = parseQuickAdd(
      [
        '21:00 Egypt vs Morocco',
        '21:00-23:00 Desert Storm',
        '9:30 م سهرة خاصة',
        '٢٣:٠٠-٠١:٠٠ سهرة منتصف الليل',
      ].join('\n'),
      '2026-12-05'
    );
    expect(lines).toHaveLength(4);
    expect(lines[0]).toMatchObject({ title: 'Egypt vs Morocco', start: '2026-12-05T21:00:00', end: '2026-12-05T22:00:00' });
    expect(lines[1]).toMatchObject({ title: 'Desert Storm', start: '2026-12-05T21:00:00', end: '2026-12-05T23:00:00' });
    expect(lines[2]).toMatchObject({ title: 'سهرة خاصة', start: '2026-12-05T21:30:00' });
    expect(lines[3]).toMatchObject({ title: 'سهرة منتصف الليل', start: '2026-12-05T23:00:00', end: '2026-12-06T01:00:00' });
    expect(toISO('2026-12-05T21:00:00')).toBe('2026-12-05T19:00:00.000Z');
  });
});

describe('Arabic Search Normalization', () => {
  it('normalizes alef/hamza, ta-marbuta, alef-maqsura, and tashkeel', () => {
    expect(normalizeArabic('الأهلي')).toBe(normalizeArabic('الاهلى'));
    expect(normalizeArabic('مُباراة كُرة القَدَم')).toBe(normalizeArabic('مباراه كره القدم'));
    expect(matchesQuery('مباراة الأهلي والزمالك', 'الاهلى')).toBe(true);
  });
});

describe('Schedule Engine (Overlaps, Gaps, Now/Next, Shift)', () => {
  const mk = (id: string, start: string, end: string): Program => ({
    id, channel_id: 'ch-1', channel_number: 1, title_ar: id, title_en: id,
    description: null, type: 'show', start_at: start, end_at: end,
    poster_url: null, tags: [], is_live: false, is_repeat: false, rating: null, extra: null,
  });

  it('detects overlaps, gaps, now/next, suggested start, and shifts', () => {
    const a = mk('A', '2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z');
    const b = mk('B', '2026-12-05T11:30:00Z', '2026-12-05T13:00:00Z');
    const c = mk('C', '2026-12-05T14:00:00Z', '2026-12-05T15:00:00Z');
    expect(findOverlaps([a, b, c])).toHaveLength(1);
    const gaps = findGaps([a, c], '2026-12-05T10:00:00Z', '2026-12-05T15:00:00Z');
    expect(gaps).toHaveLength(1);
    expect(gaps[0].minutes).toBe(120);

    const { now, next } = getNowAndNext([a, c], new Date('2026-12-05T11:00:00Z'));
    expect(now?.id).toBe('A');
    expect(next?.id).toBe('C');
    expect(suggestStart([a, c])).toBe('2026-12-05T15:00:00Z');

    const shifted = shiftPrograms([a], 30);
    expect(shifted[0].start_at).toBe('2026-12-05T10:30:00.000Z');
    expect(seedPrograms().length).toBeGreaterThanOrEqual(88);
  });
});
