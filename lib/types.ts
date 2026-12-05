export type CategoryKey = 'sports' | 'movies' | 'series' | 'kids';
export type ProgramType = 'match' | 'movie' | 'series' | 'show' | 'kids' | 'general';

export interface Category { id: string; key: CategoryKey; name_ar: string; name_en: string; icon: string; sort_order: number; }
export interface Channel {
  id: string; number: number; name_ar: string; name_en: string;
  logo_url: string | null; category_id: string | null; category_key: CategoryKey | null;
  color: string | null; sort_order: number; is_active: boolean; description: string | null;
}
export interface Program {
  id: string; channel_id: string; channel_number?: number;
  title_ar: string; title_en: string; description: string | null;
  type: ProgramType; start_at: string; end_at: string;
  poster_url: string | null; tags: string[]; is_live: boolean; is_repeat: boolean;
  rating: string | null; extra: Record<string, unknown> | null;
  status?: 'draft' | 'published';
}
export interface NowOverride { channel_id: string; program_id: string | null; free_text: string | null; set_by: string; set_at: string; }
export interface Announcement { id: string; title_ar: string; title_en: string; body_ar: string | null; body_en: string | null; is_active: boolean; starts_at: string | null; ends_at: string | null; }
export interface HostProfile { user_id: string; dev_number?: string; name: string; email: string; role: 'super_admin' | 'host'; assigned_channels: number[]; is_active: boolean; }
export interface AuditEntry { id: string; actor: string; action: string; entity: string; entity_id: string; before: unknown; after: unknown; at: string; }
export interface Settings { network_name: string; logo_url: string | null; primary_color: string; secondary_color: string; default_lang: 'ar' | 'en'; timezone: string; max_hosts: number; contact_url: string | null; is_active: boolean; }
export type Lang = 'ar' | 'en';
