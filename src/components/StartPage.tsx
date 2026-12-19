import React, { useState } from 'react';
import { Check, Pause, Play, Plus, Search, Shield, X } from 'lucide-react';
import { APP_ICON_META, SITE_CATALOG } from '../data/catalog';
import type {
  AccentId,
  AppIconId,
  FavoriteTile,
  GlassVibrancy,
  PageKey,
  ThemeMode,
} from '../types/browser';
import { getAccentActionColors, getGlassChromeClass } from '../utils/themeHelpers';
import { AppIconMark } from './AppIcons';

interface StartPageProps {
  theme: ThemeMode;
  appIcon: AppIconId;
  accentId: AccentId;
  glassVibrancy: GlassVibrancy;
  isPrivate: boolean;
  timeString: string;
  greeting: string;
  favorites: FavoriteTile[];
  onSelectFavorite: (tile: FavoriteTile) => void;
  onAddFavorite: (tile: FavoriteTile) => void;
  onRemoveFavorite: (id: string) => void;
  onOpenSearch: () => void;
  nowPlayingTitle: string;
  nowPlayingSubtitle: string;
  nowPlayingArtwork: string;
  isAudioPlaying: boolean;
  onTogglePlayAudio: () => void;
  onOpenMusicSheet: () => void;
}

const ADDABLE_PRESETS: FavoriteTile[] = [
  {
    id: 'fav-swift',
    label: 'Swift Docs',
    domain: 'developer.apple.com',
    pageKey: 'wkwebview',
    url: SITE_CATALOG.wkwebview.url,
    monogram: 'SW',
  },
  {
    id: 'fav-github',
    label: 'GitHub',
    domain: 'github.com',
    pageKey: 'github',
    url: SITE_CATALOG.github.url,
    monogram: 'GH',
  },
  {
    id: 'fav-linear',
    label: 'Linear',
    domain: 'linear.app',
    pageKey: 'linear',
    url: SITE_CATALOG.linear.url,
    monogram: 'LN',
  },
  {
    id: 'fav-essays',
    label: 'Essays',
    domain: 'essays.prism.dev',
    pageKey: 'essay',
    url: SITE_CATALOG.essay.url,
    monogram: 'ES',
  },
  {
    id: 'fav-reel',
    label: 'Motion Reel',
    domain: 'studio.prism.dev',
    pageKey: 'motion-reel',
    url: SITE_CATALOG['motion-reel'].url,
    monogram: 'MR',
  },
  {
    id: 'fav-webkit',
    label: 'WebKit',
    domain: 'webkit.org',
    pageKey: 'webkit',
    url: SITE_CATALOG.webkit.url,
    monogram: 'WK',
  },
];

export const StartPage: React.FC<StartPageProps> = ({
  theme,
  appIcon,
  accentId,
  glassVibrancy,
  isPrivate,
  timeString,
  greeting,
  favorites,
  onSelectFavorite,
  onAddFavorite,
  onRemoveFavorite,
  onOpenSearch,
  nowPlayingTitle,
  nowPlayingSubtitle,
  nowPlayingArtwork,
  isAudioPlaying,
  onTogglePlayAudio,
  onOpenMusicSheet,
}) => {
  const [isEditingFavorites, setIsEditingFavorites] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newDomain, setNewDomain] = useState('');

  const accent = getAccentActionColors(accentId, theme);
  const glassCard = getGlassChromeClass(glassVibrancy, isPrivate);
  const brandName = APP_ICON_META.find((m) => m.id === appIcon)?.name ?? 'Prism Slash';

  const handleCreateCustomFavorite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLabel = newLabel.trim();
    const trimmedDomain = newDomain.trim().replace(/^https?:\/\//i, '');
    if (!trimmedLabel || !trimmedDomain) return;

    const monogram = trimmedLabel
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const matchedKey: PageKey = trimmedDomain.includes('github')
      ? 'github'
      : trimmedDomain.includes('linear')
        ? 'linear'
        : trimmedDomain.includes('apple')
          ? 'wkwebview'
          : trimmedDomain.includes('webkit')
            ? 'webkit'
            : 'custom-search';

    onAddFavorite({
      id: `fav-custom-${Date.now().toString(36)}`,
      label: trimmedLabel,
      domain: trimmedDomain,
      pageKey: matchedKey,
      url: `https://${trimmedDomain}`,
      monogram: monogram || 'PR',
    });

    setNewLabel('');
    setNewDomain('');
  };

  const missingPresets = ADDABLE_PRESETS.filter(
    (p) => !favorites.some((f) => f.pageKey === p.pageKey),
  );

  return (
    <div className="flex flex-col min-h-full px-5 pt-6 pb-8 justify-between gap-7">
      {/* Top Identity, Live Clock & Greeting */}
      <div className="flex flex-col items-center text-center pt-2">
        <div className="mb-3.5">
          <AppIconMark
            iconId={appIcon}
            accentId={accentId}
            theme={isPrivate ? 'dark' : theme}
            size={48}
            variant="squircle"
          />
        </div>

        <p
          className={`text-[34px] font-semibold tracking-tight leading-none tabular-nums ${
            isPrivate ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
          }`}
        >
          {timeString}
        </p>

        <p
          className={`mt-2 text-[13px] font-medium ${
            isPrivate ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
          }`}
        >
          {isPrivate ? 'Private browsing · Zero local history' : `${greeting} · ${brandName}`}
        </p>

        {isPrivate && (
          <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Isolated WebKit session active</span>
          </div>
        )}

        {/* Centered Frosted Search / URL Pill */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search or enter website name"
          className={`mt-5 w-full h-12 px-4 rounded-[16px] border flex items-center gap-3 text-left ios-transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/30 ${glassCard}`}
        >
          <Search
            className={`w-4 h-4 shrink-0 ${
              isPrivate ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
            aria-hidden="true"
          />
          <span
            className={`text-[14px] truncate ${
              isPrivate ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            Search or enter website…
          </span>
        </button>
      </div>

      {/* Customizable 3-Column Pinned Favorite Tiles */}
      <section aria-label="Pinned favorites" className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2
            className={`text-[12px] font-medium ${
              isPrivate ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            Favorites
          </h2>
          <button
            type="button"
            onClick={() => setIsEditingFavorites((v) => !v)}
            className="text-[12px] font-medium px-2 py-1 -mr-2 rounded-md ios-transition hover:opacity-80 cursor-pointer"
            style={{ color: isPrivate ? '#E4E4E7' : accent.text }}
          >
            {isEditingFavorites ? 'Done' : 'Edit'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {favorites.map((tile) => (
            <div key={tile.id} className="relative group">
              <button
                type="button"
                onClick={() => {
                  if (!isEditingFavorites) onSelectFavorite(tile);
                }}
                aria-label={`Open ${tile.label} (${tile.domain})`}
                className={`w-full rounded-[16px] p-3 border flex flex-col items-center gap-2 ios-transition active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/30 ${glassCard}`}
              >
                <span
                  className={`w-9 h-9 rounded-[11px] flex items-center justify-center text-[12px] font-semibold tracking-tight font-mono ${
                    isPrivate
                      ? 'bg-white/[0.08] text-[#F4F4F6]'
                      : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#111318] dark:text-[#F4F4F6]'
                  }`}
                >
                  {tile.monogram}
                </span>
                <span
                  className={`text-[12px] font-medium truncate max-w-full ${
                    isPrivate ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
                  }`}
                >
                  {tile.label}
                </span>
              </button>

              {isEditingFavorites && (
                <button
                  type="button"
                  onClick={() => onRemoveFavorite(tile.id)}
                  aria-label={`Remove ${tile.label} from favorites`}
                  className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#111318] dark:bg-[#F4F4F6] text-white dark:text-[#0B0C10] flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Inline Edit Drawer for Customizing Favorites */}
        {isEditingFavorites && (
          <div
            className={`rounded-[16px] p-3 border space-y-2.5 ios-fade-enter ${glassCard}`}
          >
            {missingPresets.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {missingPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onAddFavorite(preset)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-black/[0.05] dark:bg-white/[0.08] text-[#111318] dark:text-[#F4F4F6] hover:opacity-80 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleCreateCustomFavorite} className="flex items-center gap-2">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Name"
                aria-label="Favorite name"
                className="w-24 h-8 px-2.5 rounded-lg text-[12px] bg-black/[0.04] dark:bg-white/[0.06] text-[#111318] dark:text-[#F4F4F6] placeholder:text-[#525866] dark:placeholder:text-[#A1A1AA] focus:outline-none"
              />
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="domain.com"
                aria-label="Favorite domain"
                className="flex-1 min-w-0 h-8 px-2.5 rounded-lg text-[12px] font-mono bg-black/[0.04] dark:bg-white/[0.06] text-[#111318] dark:text-[#F4F4F6] placeholder:text-[#525866] dark:placeholder:text-[#A1A1AA] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Add custom favorite"
                className="h-8 px-2.5 rounded-lg flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: accent.bg, color: accent.ink }}
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Compact Subtle Now Playing Ambient Strip */}
      <div
        className={`rounded-[16px] p-2.5 border flex items-center justify-between gap-3 ${glassCard}`}
      >
        <button
          type="button"
          onClick={onOpenMusicSheet}
          aria-label={`Open Now Playing: ${nowPlayingTitle}`}
          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none"
        >
          <img
            src={nowPlayingArtwork}
            alt={nowPlayingTitle}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-[10px] object-cover shrink-0 border border-black/[0.08] dark:border-white/[0.1]"
          />
          <div className="min-w-0">
            <p
              className={`text-[13px] font-medium truncate ${
                isPrivate ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
              }`}
            >
              {nowPlayingTitle}
            </p>
            <p
              className={`text-[11px] truncate ${
                isPrivate ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
              }`}
            >
              {nowPlayingSubtitle}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onTogglePlayAudio}
          aria-label={isAudioPlaying ? `Pause ${nowPlayingTitle}` : `Play ${nowPlayingTitle}`}
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ios-transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
          style={{
            backgroundColor: isPrivate ? '#F4F4F6' : accent.bg,
            color: isPrivate ? '#0B0C10' : accent.ink,
          }}
        >
          {isAudioPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
};
