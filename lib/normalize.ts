// Arabic search normalization: strip diacritics, unify alef/hamza/ya/ta-marbuta.
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ٰٟ]/g, '') // diacritics + tatweel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
export function matchesQuery(haystack: string, query: string): boolean {
  if (!query.trim()) return true;
  const h = normalizeArabic(haystack), q = normalizeArabic(query);
  return q.split(' ').every(part => h.includes(part));
}
