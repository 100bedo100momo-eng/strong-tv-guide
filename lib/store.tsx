'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { Channel, Program, Announcement, Settings, AuditEntry, Lang, HostProfile, CategoryKey } from './types';
import { seedChannels, seedPrograms, SEED_ANNOUNCEMENTS, SEED_SETTINGS, CATEGORIES } from './seed';
import { todayCairo } from './time';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { normalizeDigits } from './quickadd';

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface StoreCtx {
  lang: Lang; setLang: (l: Lang) => void;
  theme: 'dark' | 'light'; setTheme: (t: 'dark' | 'light') => void;
  fontScale: number; setFontScale: (n: number) => void;
  channels: Channel[]; programs: Program[]; announcements: Announcement[];
  settings: Settings; audit: AuditEntry[]; hosts: HostProfile[];
  favorites: string[]; toggleFavorite: (id: string) => void;
  reminders: Record<string, number>; toggleReminder: (id: string, mins?: number) => void;
  selectedProgram: Program | null; setSelectedProgram: (p: Program | null) => void;
  user: HostProfile | null;
  login: (devNumberOrEmail: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addProgram: (p: Omit<Program, 'id'>) => Program;
  updateProgram: (id: string, patch: Partial<Program>) => void;
  deleteProgram: (id: string) => void;
  addPrograms: (ps: Omit<Program, 'id'>[]) => void;
  setAnnouncement: (a: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  updateChannel: (id: string, patch: Partial<Channel>) => void;
  setHostActive: (user_id: string, active: boolean) => Promise<boolean>;
  addHost: (h: HostProfile, password?: string) => Promise<{ ok: boolean; error?: string }>;
  resetHostPassword: (user_id: string, newPassword: string) => Promise<boolean>;
  logAudit: (action: string, entity: string, entity_id: string, before: unknown, after: unknown) => void;
  lastUpdated: string;
  refresh: () => Promise<void>;
  canEditChannel: (channelNumber: number) => boolean;
  undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean;
  demoMode: boolean;
}

const Ctx = createContext<StoreCtx | null>(null);

const DEMO_HOSTS: HostProfile[] = [
  { user_id: 'demo-admin', dev_number: '1001', name: 'Owner (Super Admin)', email: 'admin@strong.tv', role: 'super_admin', assigned_channels: [], is_active: true },
  { user_id: 'demo-host-1', dev_number: '1002', name: 'Host 1', email: 'host1@strong.tv', role: 'host', assigned_channels: [1, 2, 3], is_active: true },
  { user_id: 'demo-host-2', dev_number: '1003', name: 'Host 2', email: 'host2@strong.tv', role: 'host', assigned_channels: [4, 5], is_active: true },
  { user_id: 'demo-host-3', dev_number: '1004', name: 'Host 3', email: 'host3@strong.tv', role: 'host', assigned_channels: [], is_active: true },
];

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

function mapDbChannel(row: Record<string, unknown>): Channel {
  return {
    id: String(row.id),
    number: Number(row.number),
    name_ar: String(row.name_ar),
    name_en: String(row.name_en),
    logo_url: (row.logo_url as string | null) ?? null,
    category_id: (row.category_id as string | null) ?? null,
    category_key: ((row.category_key as CategoryKey | null) ?? null),
    color: null,
    sort_order: Number(row.sort_order ?? row.number),
    is_active: Boolean(row.is_active ?? true),
    description: (row.short_desc_ar as string | null) ?? null,
  };
}

function mapDbProgram(row: Record<string, unknown>): Program {
  return {
    id: String(row.id),
    channel_id: String(row.channel_id),
    channel_number: row.channel_number !== undefined ? Number(row.channel_number) : undefined,
    title_ar: String(row.title_ar),
    title_en: String(row.title_en),
    description: (row.description as string | null) ?? null,
    type: (row.type as Program['type']) || 'show',
    start_at: String(row.start_at),
    end_at: String(row.end_at),
    poster_url: (row.poster_url as string | null) ?? null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    is_live: Boolean(row.is_live),
    is_repeat: Boolean(row.is_repeat),
    rating: (row.rating as string | null) ?? null,
    extra: (row.extra as Record<string, unknown> | null) ?? null,
    status: (row.status as 'draft' | 'published') || 'published',
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const cloudEnabled = isSupabaseConfigured();
  const [lang, setLangState] = useState<Lang>('ar');
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [fontScale, setFontScaleState] = useState(1);
  const [channels, setChannels] = useState<Channel[]>(() => seedChannels());
  const [programs, setPrograms] = useState<Program[]>(() => seedPrograms());
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);
  const [settings, setSettings] = useState<Settings>(SEED_SETTINGS);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [hosts, setHosts] = useState<HostProfile[]>(cloudEnabled ? [] : DEMO_HOSTS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [reminders, setReminders] = useState<Record<string, number>>({});
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [user, setUser] = useState<HostProfile | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());
  const [undoStack, setUndoStack] = useState<Program[][]>([]);
  const [redoStack, setRedoStack] = useState<Program[][]>([]);
  const [hydrated, setHydrated] = useState(false);

  const syncFromSupabase = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const [chRes, prRes, annRes, setRes] = await Promise.all([
      sb.from('channels').select('*').order('number', { ascending: true }),
      sb.from('programs').select('*').order('start_at', { ascending: true }),
      sb.from('announcements').select('*').order('created_at', { ascending: false }),
      sb.from('settings').select('*').eq('id', 'global').maybeSingle(),
    ]);
    if (chRes.data?.length) setChannels(chRes.data.map(r => mapDbChannel(r as Record<string, unknown>)));
    if (prRes.data) setPrograms(prRes.data.map(r => mapDbProgram(r as Record<string, unknown>)));
    if (annRes.data) setAnnouncements(annRes.data as Announcement[]);
    if (setRes.data) {
      setSettings(prev => ({
        ...prev,
        network_name: setRes.data.network_name ?? prev.network_name,
        logo_url: setRes.data.logo_url ?? null,
        primary_color: setRes.data.primary_color ?? prev.primary_color,
        secondary_color: setRes.data.secondary_color ?? prev.secondary_color,
        timezone: setRes.data.timezone ?? prev.timezone,
        max_hosts: setRes.data.max_hosts ?? prev.max_hosts,
        contact_url: setRes.data.contact_url ?? null,
        is_active: setRes.data.is_active ?? true,
      }));
    }
    setLastUpdated(new Date().toISOString());
  }, []);

  const syncAdminData = useCallback(async (profile: HostProfile | null) => {
    const sb = getSupabaseClient();
    if (!sb || !profile || profile.role !== 'super_admin') return;
    const [hRes, aRes] = await Promise.all([
      sb.from('host_profiles').select('*').order('dev_number', { ascending: true }),
      sb.from('audit_log').select('*').order('at', { ascending: false }).limit(200),
    ]);
    if (hRes.data) setHosts(hRes.data as HostProfile[]);
    if (aRes.data) {
      setAudit(aRes.data.map((r: Record<string, unknown>) => ({
        id: String(r.id),
        actor: String(r.actor_email || r.actor || 'dev'),
        action: String(r.action),
        entity: String(r.entity),
        entity_id: String(r.entity_id),
        before: r.before_data,
        after: r.after_data,
        at: String(r.at),
      })));
    }
  }, []);

  useEffect(() => {
    setLangState(load('strong:lang', 'ar'));
    setThemeState(load('strong:theme', 'dark'));
    setFontScaleState(load('strong:fontScale', 1));
    setFavorites(load('strong:favorites', []));
    setReminders(load('strong:reminders', {}));

    const sb = getSupabaseClient();
    if (!sb) {
      setChannels(load('strong:channels', seedChannels()));
      setPrograms(load('strong:programs', seedPrograms()));
      setAnnouncements(load('strong:announcements', SEED_ANNOUNCEMENTS));
      setSettings(load('strong:settings', SEED_SETTINGS));
      setAudit(load('strong:audit', []));
      setHosts(load('strong:hosts', DEMO_HOSTS));
      setUser(load('strong:user', null));
      setHydrated(true);
      return;
    }

    // Cloud mode: load cached offline snapshot first, then sync live from Supabase + subscribe Realtime
    setChannels(load('strong:cloud_channels', seedChannels()));
    setPrograms(load('strong:cloud_programs', []));
    setHydrated(true);

    void (async () => {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData?.session?.user) {
        const { data: prof } = await sb
          .from('host_profiles')
          .select('user_id, dev_number, name, email, role, assigned_channels, is_active')
          .eq('user_id', sessionData.session.user.id)
          .maybeSingle();
        if (prof && prof.is_active) {
          setUser(prof as HostProfile);
          await syncAdminData(prof as HostProfile);
        }
      }
      await syncFromSupabase();
    })();

    const channel = sb
      .channel('strong-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'channels' }, () => { void syncFromSupabase(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'programs' }, () => { void syncFromSupabase(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => { void syncFromSupabase(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => { void syncFromSupabase(); })
      .subscribe();

    return () => { void sb.removeChannel(channel); };
  }, [syncFromSupabase, syncAdminData]);

  useEffect(() => { if (!hydrated) return; save('strong:lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:theme', theme); document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:fontScale', fontScale); document.documentElement.style.fontSize = `${16 * fontScale}px`; }, [fontScale, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:favorites', favorites); }, [favorites, hydrated]);
  useEffect(() => { if (!hydrated) return; save('strong:reminders', reminders); }, [reminders, hydrated]);

  // Persist offline cache
  useEffect(() => {
    if (!hydrated) return;
    if (cloudEnabled) {
      save('strong:cloud_channels', channels);
      save('strong:cloud_programs', programs);
    } else {
      save('strong:channels', channels);
      save('strong:programs', programs);
      save('strong:announcements', announcements);
      save('strong:settings', settings);
      save('strong:audit', audit);
      save('strong:hosts', hosts);
      save('strong:user', user);
    }
  }, [channels, programs, announcements, settings, audit, hosts, user, hydrated, cloudEnabled]);

  useEffect(() => {
    if (settings.primary_color && typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--brand-red', settings.primary_color);
      document.documentElement.style.setProperty('--primary-container', settings.primary_color);
    }
  }, [settings.primary_color]);

  const pushUndo = useCallback((prev: Program[]) => {
    setUndoStack(s => [...s.slice(-19), prev]);
    setRedoStack([]);
  }, []);

  const logAudit = useCallback((action: string, entity: string, entity_id: string, before: unknown, after: unknown) => {
    const entry: AuditEntry = {
      id: makeUuid(),
      actor: user?.dev_number ? `dev#${user.dev_number}` : (user?.email || 'system'),
      action,
      entity,
      entity_id,
      before,
      after,
      at: new Date().toISOString(),
    };
    setAudit(a => [entry, ...a].slice(0, 500));
    const sb = getSupabaseClient();
    if (sb && user) {
      void sb.from('audit_log').insert({
        actor: user.user_id,
        actor_email: entry.actor,
        action,
        entity,
        entity_id,
        before_data: before ?? null,
        after_data: after ?? null,
      });
    }
  }, [user]);

  const value: StoreCtx = useMemo(() => ({
    lang, setLang: setLangState, theme, setTheme: setThemeState, fontScale, setFontScale: setFontScaleState,
    channels, programs, announcements, settings, audit, hosts, favorites, reminders,
    selectedProgram, setSelectedProgram, user, lastUpdated,
    demoMode: !cloudEnabled,
    toggleFavorite: (id: string) => setFavorites(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]),
    toggleReminder: (id: string, mins = 15) => setReminders(r => { const n = { ...r }; if (n[id] !== undefined) delete n[id]; else n[id] = mins; return n; }),
    login: async (devNumberOrEmail: string, password: string) => {
      const normalizedInput = normalizeDigits(devNumberOrEmail).trim();
      const sb = getSupabaseClient();
      if (sb) {
        try {
          const res = await fetch('/api/dev/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ devNumber: normalizedInput, password }),
          });
          const data = await res.json();
          if (!res.ok || !data?.ok || !data?.session || !data?.profile) return false;
          await sb.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          });
          const prof = data.profile as HostProfile;
          setUser(prof);
          await Promise.all([syncFromSupabase(), syncAdminData(prof)]);
          return true;
        } catch {
          return false;
        }
      }
      if (password.length < 4) return false;
      const h = hosts.find(x =>
        x.is_active && (
          x.dev_number === normalizedInput ||
          x.email.toLowerCase() === normalizedInput.toLowerCase()
        )
      );
      if (!h) return false;
      setUser(h); logAudit('login', 'host', h.dev_number || h.user_id, null, { dev_number: h.dev_number }); return true;
    },
    logout: async () => {
      logAudit('logout', 'host', user?.dev_number || user?.user_id || '', null, null);
      const sb = getSupabaseClient();
      if (sb) await sb.auth.signOut();
      setUser(null);
    },
    addProgram: (p) => {
      const id = makeUuid();
      const ch = channels.find(c => c.id === p.channel_id || c.number === p.channel_number);
      const prog: Program = {
        ...p,
        id,
        channel_id: ch?.id || p.channel_id,
        channel_number: ch?.number ?? p.channel_number ?? 1,
      };
      setPrograms(prev => { pushUndo(prev); return [...prev, prog]; });
      const sb = getSupabaseClient();
      if (sb) {
        void sb.from('programs').insert({
          id: prog.id,
          channel_id: prog.channel_id,
          channel_number: prog.channel_number,
          title_ar: prog.title_ar,
          title_en: prog.title_en,
          description: prog.description,
          type: prog.type,
          start_at: prog.start_at,
          end_at: prog.end_at,
          poster_url: prog.poster_url,
          tags: prog.tags,
          is_live: prog.is_live,
          is_repeat: prog.is_repeat,
          rating: prog.rating,
          extra: prog.extra,
          status: prog.status || 'published',
        });
      }
      logAudit('create', 'program', prog.id, null, prog);
      setLastUpdated(new Date().toISOString());
      return prog;
    },
    updateProgram: (id, patch) => {
      setPrograms(prev => {
        pushUndo(prev);
        const before = prev.find(x => x.id === id);
        const after = { ...before, ...patch } as Program;
        logAudit('update', 'program', id, before, after);
        return prev.map(x => x.id === id ? { ...x, ...patch } : x);
      });
      const sb = getSupabaseClient();
      if (sb) void sb.from('programs').update(patch).eq('id', id);
      setLastUpdated(new Date().toISOString());
    },
    deleteProgram: (id) => {
      setPrograms(prev => {
        pushUndo(prev);
        const before = prev.find(x => x.id === id);
        logAudit('delete', 'program', id, before, null);
        return prev.filter(x => x.id !== id);
      });
      const sb = getSupabaseClient();
      if (sb) void sb.from('programs').delete().eq('id', id);
      setLastUpdated(new Date().toISOString());
    },
    addPrograms: (ps) => {
      const created: Program[] = ps.map(p => {
        const ch = channels.find(c => c.id === p.channel_id || c.number === p.channel_number);
        return {
          ...p,
          id: makeUuid(),
          channel_id: ch?.id || p.channel_id,
          channel_number: ch?.number ?? p.channel_number ?? 1,
        };
      });
      setPrograms(prev => { pushUndo(prev); return [...prev, ...created]; });
      const sb = getSupabaseClient();
      if (sb && created.length) {
        void sb.from('programs').insert(created.map(prog => ({
          id: prog.id,
          channel_id: prog.channel_id,
          channel_number: prog.channel_number,
          title_ar: prog.title_ar,
          title_en: prog.title_en,
          description: prog.description,
          type: prog.type,
          start_at: prog.start_at,
          end_at: prog.end_at,
          poster_url: prog.poster_url,
          tags: prog.tags,
          is_live: prog.is_live,
          is_repeat: prog.is_repeat,
          rating: prog.rating,
          extra: prog.extra,
          status: prog.status || 'published',
        })));
      }
      logAudit('bulk-create', 'program', `bulk-${created.length}`, null, { count: created.length });
      setLastUpdated(new Date().toISOString());
    },
    setAnnouncement: (a) => {
      const id = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(a.id) ? a.id : makeUuid();
      const next = { ...a, id };
      setAnnouncements(prev => prev.some(x => x.id === a.id || x.id === id) ? prev.map(x => (x.id === a.id || x.id === id) ? next : x) : [next, ...prev]);
      const sb = getSupabaseClient();
      if (sb) {
        void sb.from('announcements').upsert({
          id: next.id,
          title_ar: next.title_ar,
          title_en: next.title_en,
          body_ar: next.body_ar,
          body_en: next.body_en,
          is_active: next.is_active,
          starts_at: next.starts_at,
          ends_at: next.ends_at,
        });
      }
      logAudit('upsert', 'announcement', next.id, null, next);
    },
    deleteAnnouncement: (id) => {
      setAnnouncements(prev => prev.filter(x => x.id !== id));
      const sb = getSupabaseClient();
      if (sb) void sb.from('announcements').delete().eq('id', id);
      logAudit('delete', 'announcement', id, null, null);
    },
    updateSettings: (s) => {
      setSettings(prev => {
        const merged = { ...prev, ...s };
        const sb = getSupabaseClient();
        if (sb) {
          void sb.from('settings').upsert({
            id: 'global',
            network_name: merged.network_name,
            logo_url: merged.logo_url,
            primary_color: merged.primary_color,
            secondary_color: merged.secondary_color,
            timezone: merged.timezone,
            max_hosts: merged.max_hosts,
            contact_url: merged.contact_url,
            is_active: merged.is_active,
          });
        }
        return merged;
      });
      logAudit('update', 'settings', 'global', null, s);
    },
    updateChannel: (id, patch) => {
      setChannels(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c));
      const sb = getSupabaseClient();
      if (sb) {
        const dbPatch: Record<string, unknown> = {};
        if ('category_key' in patch) dbPatch.category_key = patch.category_key;
        if ('is_active' in patch) dbPatch.is_active = patch.is_active;
        if ('logo_url' in patch) dbPatch.logo_url = patch.logo_url;
        if (Object.keys(dbPatch).length > 0) void sb.from('channels').update(dbPatch).eq('id', id);
      }
      logAudit('update', 'channel', id, null, patch);
    },
    setHostActive: async (user_id, active) => {
      const sb = getSupabaseClient();
      if (sb) {
        const { data: sessionData } = await sb.auth.getSession();
        const token = sessionData?.session?.access_token;
        const res = await fetch('/api/dev/hosts', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
          body: JSON.stringify({ userId: user_id, isActive: active }),
        });
        if (!res.ok) return false;
      }
      setHosts(prev => prev.map(h => h.user_id === user_id ? { ...h, is_active: active } : h));
      logAudit(active ? 'enable' : 'disable', 'host', user_id, null, { active });
      return true;
    },
    addHost: async (h, password) => {
      const sb = getSupabaseClient();
      if (sb) {
        const { data: sessionData } = await sb.auth.getSession();
        const token = sessionData?.session?.access_token;
        const res = await fetch('/api/dev/hosts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
          body: JSON.stringify({
            devNumber: h.dev_number,
            password,
            name: h.name,
            assignedChannels: h.assigned_channels,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) return { ok: false, error: data?.error || 'failed' };
        setHosts(prev => [...prev, data.host as HostProfile]);
        return { ok: true };
      }
      setHosts(prev => [...prev, h]);
      logAudit('create', 'host', h.user_id, null, h);
      return { ok: true };
    },
    resetHostPassword: async (user_id, newPassword) => {
      const sb = getSupabaseClient();
      if (sb) {
        const { data: sessionData } = await sb.auth.getSession();
        const token = sessionData?.session?.access_token;
        const res = await fetch('/api/dev/hosts', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
          body: JSON.stringify({ userId: user_id, newPassword }),
        });
        return res.ok;
      }
      return newPassword.length >= 4;
    },
    logAudit,
    refresh: async () => {
      if (cloudEnabled) await syncFromSupabase();
      else setLastUpdated(new Date().toISOString());
    },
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
  }), [lang, theme, fontScale, channels, programs, announcements, settings, audit, hosts, favorites, reminders, selectedProgram, user, lastUpdated, undoStack, redoStack, logAudit, cloudEnabled, syncFromSupabase, syncAdminData]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
}
export { CATEGORIES };
export function todayStr() { return todayCairo(); }
