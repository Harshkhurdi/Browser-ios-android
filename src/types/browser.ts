export type ThemeMode = 'dark' | 'light';

export type BarPosition = 'bottom' | 'top';

export type TabSwitcherStyle = 'grid' | 'list';

export type SpaceId = 'engineering' | 'design' | 'reading';

export type AppIconId =
  | 'prism-slash'
  | 'kinetic-arc'
  | 'velo-monolith'
  | 'pure-aperture';

export type AccentId =
  | 'monochrome'
  | 'ios-blue'
  | 'obsidian-cyan'
  | 'warm-titanium'
  | 'forest-emerald';

export type GlassVibrancy = 'ultra-thin' | 'thin' | 'solid';

export type PageKey =
  | 'start'
  | 'wkwebview'
  | 'github'
  | 'linear'
  | 'essay'
  | 'motion-reel'
  | 'webkit'
  | 'custom-search';

export type MusicSourceTab = 'ambient' | 'local' | 'tabs';

export type ActiveSheet =
  | 'none'
  | 'tabs'
  | 'search'
  | 'music'
  | 'settings';

export interface HistoryEntry {
  pageKey: PageKey;
  url: string;
  title: string;
  query?: string;
}

export interface BrowserTab {
  id: string;
  spaceId: SpaceId;
  isPrivate: boolean;
  pageKey: PageKey;
  title: string;
  url: string;
  domain: string;
  pinned: boolean;
  hasAudio: boolean;
  isAudioPlaying: boolean;
  isMuted: boolean;
  query?: string;
  history: HistoryEntry[];
  historyIndex: number;
  lastActiveAt: number;
}

export interface FavoriteTile {
  id: string;
  label: string;
  domain: string;
  pageKey: PageKey;
  url: string;
  monogram: string;
}

export interface AmbientTrack {
  id: string;
  title: string;
  chordLabel: string;
  artist: string;
  durationSec: number;
  artwork: string;
  frequencies: number[];
  filterCutoff: number;
}

export interface LocalTrack {
  id: string;
  title: string;
  artist: string;
  format: 'FLAC' | 'M4A' | 'MP3';
  bitrate: string;
  durationSec: number;
  artwork: string;
  frequencies: number[];
}

export interface BrowserSettings {
  barPosition: BarPosition;
  tabSwitcherStyle: TabSwitcherStyle;
  adShieldEnabled: boolean;
  smartHibernation: boolean;
  privateTabDefault: boolean;
  theme: ThemeMode;
  appIcon: AppIconId;
  accent: AccentId;
  glassVibrancy: GlassVibrancy;
}

export interface AccentPalette {
  id: AccentId;
  name: string;
  swatchHex: string;
  darkBg: string;
  darkInk: string;
  darkText: string;
  lightBg: string;
  lightInk: string;
  lightText: string;
}

export interface SiteMeta {
  pageKey: PageKey;
  title: string;
  url: string;
  domain: string;
  summary: string;
  hasAudio?: boolean;
}
