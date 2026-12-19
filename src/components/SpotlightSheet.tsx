import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Compass, Globe, Search, Star, X } from 'lucide-react';
import type {
  AccentId,
  BrowserTab,
  FavoriteTile,
  GlassVibrancy,
  ThemeMode,
} from '../types/browser';
import {
  fuzzySearchAll,
  resolveSiteFromInput,
  type SearchResultItem,
} from '../utils/browserEngine';
import { getAccentActionColors, getSheetSurfaceClass } from '../utils/themeHelpers';

interface SpotlightSheetProps {
  isOpen: boolean;
  tabs: BrowserTab[];
  favorites: FavoriteTile[];
  isPrivateMode: boolean;
  initialValue: string;
  glassVibrancy: GlassVibrancy;
  theme: ThemeMode;
  accentId: AccentId;
  onClose: () => void;
  onSelectResult: (item: SearchResultItem) => void;
  onSubmitRawInput: (raw: string) => void;
}

export const SpotlightSheet: React.FC<SpotlightSheetProps> = ({
  isOpen,
  tabs,
  favorites,
  isPrivateMode,
  initialValue,
  glassVibrancy,
  theme,
  accentId,
  onClose,
  onSelectResult,
  onSubmitRawInput,
}) => {
  const [query, setQuery] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const accent = getAccentActionColors(accentId, theme);
  const sheetBg = getSheetSurfaceClass(glassVibrancy);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialValue);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 30);
    }
  }, [isOpen, initialValue]);

  const results = useMemo(
    () => fuzzySearchAll(query, tabs, favorites, isPrivateMode),
    [query, tabs, favorites, isPrivateMode],
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (results.length > 0 && results[0].kind !== 'web-search') {
      onSelectResult(results[0]);
      return;
    }
    const resolved = resolveSiteFromInput(trimmed);
    onSubmitRawInput(resolved.url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight quick search"
      className={`absolute inset-0 z-40 flex flex-col pt-[58px] px-4 pb-6 ios-fade-enter ${sheetBg}`}
    >
      {/* Search Bar Header */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
        <div className="flex-1 h-11 px-3.5 rounded-[14px] bg-black/[0.06] dark:bg-white/[0.09] border border-black/[0.06] dark:border-white/[0.1] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tabs, favorites, or enter URL…"
            aria-label="Search or enter website URL"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#111318] dark:text-[#F4F4F6] placeholder:text-[#525866] dark:placeholder:text-[#A1A1AA] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="w-5 h-5 rounded-full bg-black/15 dark:bg-white/20 flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-2 py-2 text-[14px] font-medium cursor-pointer shrink-0"
          style={{ color: accent.text }}
        >
          Cancel
        </button>
      </form>

      {/* Instant Fuzzy Results */}
      <div className="mt-4 flex-1 overflow-y-auto no-scrollbar space-y-1">
        <p className="px-1.5 pb-1 text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
          {query.trim() ? 'Top Matches' : 'Open Tabs & Favorites'}
        </p>

        <div className="rounded-[16px] bg-white/80 dark:bg-[#191B22]/90 border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectResult(item)}
              className="w-full px-3.5 py-3 flex items-center gap-3 text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.05] ios-transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center shrink-0 text-[#525866] dark:text-[#A1A1AA]">
                {item.kind === 'open-tab' ? (
                  <Compass className="w-4 h-4" />
                ) : item.kind === 'favorite' ? (
                  <Star className="w-4 h-4" />
                ) : item.kind === 'direct-url' ? (
                  <Globe className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                  {item.title}
                </p>
                <p className="text-[11.5px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
                  {item.subtitle}
                </p>
              </div>

              <ArrowUpRight className="w-4 h-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
