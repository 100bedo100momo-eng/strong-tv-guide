'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { Channel, Program, Announcement, Settings, AuditEntry, Lang, HostProfile } from './types';
import { seedChannels, seedPrograms, SEED_ANNOUNCEMENTS, SEED_SETTINGS, CATEGORIES } from './seed';
import { todayCairo } from './time';

interface StoreCtx {
  lang: Lang; setLang: (l: Lang) => void;
  theme: 'dark' | 'light'; setTheme: (t: 'dark' | 'light') => void;
  fontScale: number; setFontScale: (n: number) => void;
  channels: Channel[]; programs: Program[]; announcements: Announcement[];
  settings: Settings; audit: AuditEntry[]; hosts: HostProfile[];
  favorites: string[]; toggleFavorite: (id: string) => void;
  reminders: Record<string, number>; toggleReminder: (id: string, mins?: number) => void;
  selectedProgram: Program | null; setSelectedProgram: (p: Program | null) => void;
  user: HostProfile | null; login: (email: string, password: string) => boolean; logout: () => void;
  addProgram: (p: Omit<Program, 'id'>) => Program;
  updateProgram: (id: string, patch: Partial<Program>) => void;
  deleteProgram: (id: string) => void;
  addPrograms: (ps: Omit<Program, 'id'>[]) => void;
  setAnnouncement: (a: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  updateChannel: (id: string, patch: Partial<Channel>) => void;
  setHostActive: (user_id: string, active: boolean) => void;
  addHost: (h: HostProfile) => void;
  logAudit: (action: string, entity: string, entity_id: string, before: unknown, after: unknown) => void;
  lastUpdated: string;
  refresh: () => void;
  canEditChannel: (channelNumber: number) => boolean;
  undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean;
  demoMode: boolean;
}

const Ctx = createContext<StoreCtx | null>(null);

const DEMO_HOSTS: HostProfile[] = [
  { user_id: 'demo-admin', name: 'Owner (Super Admin)', email: 'admin@strong.tv', role: 'super_admin', assigned_channels: [], is_active: true },
  { user_id: 'demo-host-1', name: 'Host 1', email: 'host1@strong.tv', role: 'host', assigned_channels: [1, 2, 3], is_active: true },
  { user_id: 'demo-host-2', name: 'Host 2', email: 'host2@strong.tv', role: 'host', assigned_channels: [4, 5], is_active: true },
  { user_id: 'demo-host-3', name: 'Host 3', email: 'host3@strong.tv', role: 'host', assigned_channels: [], is_active: true },
];

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [fontScale, setFontScaleState] = useState(1);
  const [channels, setChannels] = useState<Channel[]>(() => seedChannels());
  const [programs, setPrograms] = useState<Program[]>(() => seedPrograms());
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);
  const [settings, setSettings] = useState<Settings>(SEED_SETTINGS);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [hosts, setHosts] = useState<HostProfile[]>(DEMO_HOSTS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [reminders, setReminders] = useState<Record<string, number>>({});
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [user, setUser] = useState<HostProfile | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());
  const [undoStack, setUndoStack] = useState<Program[][]>([]);
  const [redoStack, setRedoStack] = useState<Program[][]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLangState(load('strong:lang', 'ar'));
    setThemeState(load('strong:theme', 'dark'));
    setFontScaleState(load('strong:fontScale', 1));
    setChannels(load('strong:channels', seedChannels()));
    setPrograms(load('strong:programs', seedPrograms()));
    setAnnouncements(load('strong:announcements', SEED_ANNOUNCEMENTS));
    setSettings(load('strong:settings', SEED_SETTINGS));
    setAudit(load('strong:audit', []));
    setHosts(load('strong:hosts', DEMO_HOSTS));
    setFavorites(load('strong:favorites', []));
    setReminders(load('strong:reminders', {}));
    setUser(load('strong:user', null));
    setHydrated(true);
  }, []);

  useEffect(() => { if (!hydrated) return; save('strong:lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:theme', theme); document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:fontScale', fontScale); document.documentElement.style.fontSize = `${16 * fontScale}px`; }, [fontScale, hydrated]);
  useEffect(() => { if (hydrated) save('strong:channels', channels); }, [channels, hydrated]);
  useEffect(() => { if (hydrated) save('strong:programs', programs); }, [programs, hydrated]);
  useEffect(() => { if (hydrated) save('strong:announcements', announcements); }, [announcements, hydrated]);
  useEffect(() => { if (hydrated) save('strong:settings', settings); }, [settings, hydrated]);
  useEffect(() => { if (hydrated) save('strong:audit', audit); }, [audit, hydrated]);
  useEffect(() => { if (hydrated) save('strong:hosts', hosts); }, [hosts, hydrated]);
  useEffect(() => { if (hydrated) save('strong:favorites', favorites); }, [favorites, hydrated]);
  useEffect(() => { if (hydrated) save('strong:reminders', reminders); }, [reminders, hydrated]);
  useEffect(() => { if (hydrated) save('strong:user', user); }, [user, hydrated]);

  const pushUndo = useCallback((prev: Program[]) => {
    setUndoStack(s => [...s.slice(-19), prev]);
    setRedoStack([]);
  }, []);

  const logAudit = useCallback((action: string, entity: string, entity_id: string, before: unknown, after: unknown) => {
    setAudit(a => [{ id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, actor: user?.email || 'system', action, entity, entity_id, before, after, at: new Date().toISOString() }, ...a].slice(0, 500));
  }, [user]);

  const value: StoreCtx = useMemo(() => ({
    lang, setLang: setLangState, theme, setTheme: setThemeState, fontScale, setFontScale: setFontScaleState,
    channels, programs, announcements, settings, audit, hosts, favorites, reminders,
    selectedProgram, setSelectedProgram, user, lastUpdated,
    demoMode: true,
    toggleFavorite: (id: string) => setFavorites(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]),
    toggleReminder: (id: string, mins = 15) => setReminders(r => { const n = { ...r }; if (n[id] !== undefined) delete n[id]; else n[id] = mins; return n; }),
    login: (email: string, password: string) => {
      if (password.length < 4) return false;
      const h = hosts.find(x => x.email.toLowerCase() === email.toLowerCase() && x.is_active);
      if (!h) return false;
      setUser(h); logAudit('login', 'host', h.user_id, null, { email }); return true;
    },
    logout: () => { logAudit('logout', 'host', user?.user_id || '', null, null); setUser(null); },
    addProgram: (p) => {
      const prog: Program = { ...p, id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
      setPrograms(prev => { pushUndo(prev); return [...prev, prog]; });
      logAudit('create', 'program', prog.id, null, prog); setLastUpdated(new Date().toISOString());
      return prog;
    },
    updateProgram: (id, patch) => {
      setPrograms(prev => { pushUndo(prev); const before = prev.find(x => x.id === id); const after = { ...before, ...patch } as Program; logAudit('update', 'program', id, before, after); return prev.map(x => x.id === id ? { ...x, ...patch } : x); });
      setLastUpdated(new Date().toISOString());
    },
    deleteProgram: (id) => {
      setPrograms(prev => { pushUndo(prev); const before = prev.find(x => x.id === id); logAudit('delete', 'program', id, before, null); return prev.filter(x => x.id !== id); });
      setLastUpdated(new Date().toISOString());
    },
    addPrograms: (ps) => {
      const created = ps.map(p => ({ ...p, id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }));
      setPrograms(prev => { pushUndo(prev); return [...prev, ...created]; });
      logAudit('bulk-create', 'program', `bulk-${created.length}`, null, created); setLastUpdated(new Date().toISOString());
    },
    setAnnouncement: (a) => { setAnnouncements(prev => prev.some(x => x.id === a.id) ? prev.map(x => x.id === a.id ? a : x) : [...prev, a]); logAudit('upsert', 'announcement', a.id, null, a); },
    deleteAnnouncement: (id) => { setAnnouncements(prev => prev.filter(x => x.id !== id)); logAudit('delete', 'announcement', id, null, null); },
    updateSettings: (s) => { setSettings(prev => ({ ...prev, ...s })); logAudit('update', 'settings', 'global', null, s); },
    updateChannel: (id, patch) => { setChannels(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c)); logAudit('update', 'channel', id, null, patch); },
    setHostActive: (user_id, active) => { setHosts(prev => prev.map(h => h.user_id === user_id ? { ...h, is_active: active } : h)); logAudit(active ? 'enable' : 'disable', 'host', user_id, null, { active }); },
    addHost: (h) => { setHosts(prev => [...prev, h]); logAudit('create', 'host', h.user_id, null, h); },
    logAudit, refresh: () => setLastUpdated(new Date().toISOString()),
    canEditChannel: (n: number) => {
      if (!user || !user.is_active) return false;
      if (user.role === 'super_admin') return true;
      return user.assigned_channels.includes(n);
    },
    undo: () => {
      setUndoStack(s => {
        if (!s.length) return s;
        const prev = s[s.length - 1];
        setRedoStack(r => [...r, programs]);
        setPrograms(prev);
        return s.slice(0, -1);
      });
    },
    redo: () => {
      setRedoStack(s => {
        if (!s.length) return s;
        const next = s[s.length - 1];
        setUndoStack(u => [...u, programs]);
        setPrograms(next);
        return s.slice(0, -1);
      });
    },
    canUndo: undoStack.length > 0, canRedo: redoStack.length > 0,
  }), [lang, theme, fontScale, channels, programs, announcements, settings, audit, hosts, favorites, reminders, selectedProgram, user, lastUpdated, undoStack, redoStack, logAudit]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
}
export { CATEGORIES };
export function todayStr() { return todayCairo(); }
