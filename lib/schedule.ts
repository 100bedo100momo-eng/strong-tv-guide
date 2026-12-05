import type { Program } from './types';

export interface Overlap { a: Program; b: Program; }
export interface Gap { after: Program | null; before: Program | null; start: string; end: string; minutes: number; }

export function sortPrograms(programs: Program[]): Program[] {
  return [...programs].sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
}

export function findOverlaps(programs: Program[]): Overlap[] {
  const sorted = sortPrograms(programs);
  const out: Overlap[] = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i], b = sorted[j];
      if (new Date(b.start_at).getTime() >= new Date(a.end_at).getTime()) break;
      if (new Date(a.start_at).getTime() < new Date(b.end_at).getTime() && new Date(b.start_at).getTime() < new Date(a.end_at).getTime()) {
        out.push({ a, b });
      }
    }
  }
  return out;
}

export function findGaps(programs: Program[], dayStartISO: string, dayEndISO: string): Gap[] {
  const sorted = sortPrograms(programs);
  const gaps: Gap[] = [];
  let cursor = new Date(dayStartISO).getTime();
  let prev: Program | null = null;
  for (const p of sorted) {
    const s = new Date(p.start_at).getTime(), e = new Date(p.end_at).getTime();
    if (s > cursor) gaps.push({ after: prev, before: p, start: new Date(cursor).toISOString(), end: new Date(s).toISOString(), minutes: Math.round((s - cursor) / 60000) });
    if (e > cursor) { cursor = e; prev = p; }
  }
  const end = new Date(dayEndISO).getTime();
  if (end > cursor) gaps.push({ after: prev, before: null, start: new Date(cursor).toISOString(), end: new Date(end).toISOString(), minutes: Math.round((end - cursor) / 60000) });
  return gaps.filter(g => g.minutes >= 5);
}

export function getNowAndNext(programs: Program[], now = new Date()): { now: Program | null; next: Program | null } {
  const sorted = sortPrograms(programs);
  let nowP: Program | null = null, nextP: Program | null = null;
  for (const p of sorted) {
    if (new Date(p.start_at).getTime() <= now.getTime() && now.getTime() < new Date(p.end_at).getTime()) nowP = p;
    if (new Date(p.start_at).getTime() > now.getTime() && !nextP) nextP = p;
  }
  return { now: nowP, next: nextP };
}

export function suggestStart(programs: Program[]): string | null {
  const sorted = sortPrograms(programs);
  if (!sorted.length) return null;
  return sorted[sorted.length - 1].end_at;
}

export function shiftPrograms(programs: Program[], minutes: number): Program[] {
  const ms = minutes * 60000;
  return programs.map(p => ({ ...p, start_at: new Date(new Date(p.start_at).getTime() + ms).toISOString(), end_at: new Date(new Date(p.end_at).getTime() + ms).toISOString() }));
}
