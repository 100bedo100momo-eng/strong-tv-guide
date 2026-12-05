// Quick-add parser: "21:00 Egypt vs Morocco" | "21:00-23:00 Movie name" | "9:00 PM Show"
// Supports Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩), 24h and 12h (am/pm, ص/م), dash variants.
export interface ParsedLine { line: number; raw: string; title: string; start: string; end: string | null; error?: string; }

const AR_DIGITS: Record<string, string> = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9', '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };
export function normalizeDigits(s: string): string { return s.replace(/[٠-٩۰-۹]/g, c => AR_DIGITS[c] ?? c); }

function parseTimeToken(tok: string): { h: number; m: number } | null {
  const t = normalizeDigits(tok.trim().toLowerCase()).replace(/\s+/g, '');
  const m = t.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|ص|م)?$/);
  if (!m) return null;
  let h = Number(m[1]); const min = Number(m[2] || '0');
  const ap = m[3];
  if (ap === 'pm' || ap === 'م') { if (h < 12) h += 12; }
  if (ap === 'am' || ap === 'ص') { if (h === 12) h = 0; }
  if (h > 23 || min > 59) return null;
  return { h, m: min };
}

export function parseQuickAdd(text: string, dateStr: string, defaultDurationMin = 60): ParsedLine[] {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  return lines.map((raw, idx) => {
    const line = idx + 1;
    const norm = normalizeDigits(raw);
    // Match leading time range or single time
    const m = norm.match(/^(\d{1,2}(?::\d{2})?\s*(?:am|pm|ص|م)?)\s*(?:[-–—~]\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|ص|م)?))?\s+(.+)$/i);
    if (!m) return { line, raw, title: '', start: '', end: null, error: 'time-missing' };
    const startT = parseTimeToken(m[1]);
    if (!startT) return { line, raw, title: '', start: '', end: null, error: 'time-invalid' };
    const title = m[3].trim();
    if (!title) return { line, raw, title: '', start: '', end: null, error: 'title-missing' };
    const start = `${dateStr}T${String(startT.h).padStart(2, '0')}:${String(startT.m).padStart(2, '0')}:00`;
    let end: string | null = null;
    if (m[2]) {
      const endT = parseTimeToken(m[2]);
      if (!endT) return { line, raw, title, start, end: null, error: 'end-invalid' };
      end = `${dateStr}T${String(endT.h).padStart(2, '0')}:${String(endT.m).padStart(2, '0')}:00`;
      // Overnight: end <= start means next day
      if (end <= start) {
        const d = new Date(end + 'Z'); d.setUTCDate(d.getUTCDate() + 1);
        end = d.toISOString().slice(0, 19);
      }
    } else if (defaultDurationMin > 0) {
      const d = new Date(start + 'Z'); d.setUTCMinutes(d.getUTCMinutes() + defaultDurationMin);
      end = d.toISOString().slice(0, 19);
    }
    return { line, raw, title, start, end };
  });
}

export function toISO(localDateTime: string): string {
  // localDateTime is Cairo wall time "YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss" -> UTC ISO
  const normalized = localDateTime.length === 16 ? `${localDateTime}:00` : localDateTime.slice(0, 19);
  const d = new Date(normalized + '+02:00');
  const cairo = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  const inputHour = Number(normalized.slice(11, 13));
  const cairoHour = Number(cairo.split(':')[0]) % 24;
  let diff = inputHour - cairoHour;
  if (diff > 12) diff -= 24; if (diff < -12) diff += 24;
  if (diff !== 0) d.setHours(d.getHours() + diff);
  return d.toISOString();
}

export function defaultEnd(startISO: string, minutes = 60): string {
  return new Date(new Date(startISO).getTime() + minutes * 60000).toISOString();
}
