import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Music2,
  RotateCw,
  Shield,
  ShieldOff,
} from 'lucide-react';
import type {
  AccentId,
  BarPosition,
  BrowserTab,
  GlassVibrancy,
  ThemeMode,
} from '../types/browser';
import { getAccentActionColors, getGlassChromeClass } from '../utils/themeHelpers';

interface AddressChromeProps {
  barPosition: BarPosition;
  activeTab: BrowserTab;
  tabCount: number;
  isPrivate: boolean;
  adShieldEnabled: boolean;
  glassVibrancy: GlassVibrancy;
  theme: ThemeMode;
  accentId: AccentId;
  isAudioPlaying: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onOpenSearch: () => void;
  onReload: () => void;
  onToggleShield: () => void;
  onOpenMusic: () => void;
  onOpenTabs: () => void;
  onOpenSettings: () => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onCycleAdjacentTab: (direction: -1 | 1) => void;
}

export const TopAddressBar: React.FC<
  Pick<
    AddressChromeProps,
    | 'activeTab'
    | 'isPrivate'
    | 'adShieldEnabled'
    | 'glassVibrancy'
    | 'theme'
    | 'accentId'
    | 'onOpenSearch'
    | 'onReload'
    | 'onToggleShield'
    | 'onCycleAdjacentTab'
  >
> = ({
  activeTab,
  isPrivate,
  adShieldEnabled,
  glassVibrancy,
  theme,
  accentId,
  onOpenSearch,
  onReload,
  onToggleShield,
  onCycleAdjacentTab,
}) => {
  const [reloading, setReloading] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const glass = getGlassChromeClass(glassVibrancy, isPrivate);
  const accent = getAccentActionColors(accentId, theme);

  const triggerReload = () => {
    setReloading(true);
    onReload();
    setTimeout(() => setReloading(false), 420);
  };

  return (
    <div className="px-3.5 pt-1 pb-2 shrink-0 z-20 ios-fade-enter" data-testid="top-address-bar">
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) > 42) {
            onCycleAdjacentTab(delta > 0 ? -1 : 1);
          }
        }}
        className={`h-[44px] px-1.5 rounded-[16px] border flex items-center gap-1 shadow-xs ${glass}`}
      >
        <button
          type="button"
          onClick={onToggleShield}
          aria-label={adShieldEnabled ? 'Ad shield active (tap to toggle)' : 'Ad shield paused (tap to enable)'}
          className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
          style={adShieldEnabled ? { color: isPrivate ? '#F4F4F6' : accent.text } : undefined}
        >
          {adShieldEnabled ? (
            <Shield className="w-[16px] h-[16px]" strokeWidth={2} />
          ) : (
            <ShieldOff className="w-[16px] h-[16px] opacity-50" strokeWidth={2} />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label={`Address bar: ${activeTab.domain}. Tap to search or enter URL`}
          className="flex-1 min-w-0 h-9 px-1 flex items-center justify-center gap-1.5 text-center cursor-pointer focus-visible:outline-none"
        >
          <span
            className={`text-[13.5px] font-medium truncate ${
              activeTab.pageKey === 'start'
                ? 'text-[#525866] dark:text-[#A1A1AA]'
                : isPrivate
                  ? 'text-[#F4F4F6]'
                  : 'text-[#111318] dark:text-[#F4F4F6]'
            }`}
          >
            {activeTab.domain}
          </span>
        </button>

        <button
          type="button"
          onClick={triggerReload}
          aria-label="Reload page"
          className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
        >
          <RotateCw
            className={`w-[15px] h-[15px] transition-transform duration-300 ${
              reloading ? 'rotate-360' : ''
            }`}
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
};

export const BottomChromeBar: React.FC<AddressChromeProps> = ({
  barPosition,
  activeTab,
  tabCount,
  isPrivate,
  adShieldEnabled,
  glassVibrancy,
  theme,
  accentId,
  isAudioPlaying,
  canGoBack,
  canGoForward,
  onOpenSearch,
  onReload,
  onToggleShield,
  onOpenMusic,
  onOpenTabs,
  onOpenSettings,
  onGoBack,
  onGoForward,
  onCycleAdjacentTab,
}) => {
  const [reloading, setReloading] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const glass = getGlassChromeClass(glassVibrancy, isPrivate);
  const accent = getAccentActionColors(accentId, theme);

  const triggerReload = () => {
    setReloading(true);
    onReload();
    setTimeout(() => setReloading(false), 420);
  };

  if (barPosition === 'top') {
    // Slim Bottom Action Bar when Address Bar is moved to Top
    return (
      <nav
        aria-label="Browser navigation actions"
        data-testid="bottom-slim-bar"
        className={`shrink-0 z-20 px-4 pt-2 pb-5 border-t ios-fade-enter ${glass}`}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onGoBack}
            disabled={!canGoBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] disabled:opacity-30 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onGoForward}
            disabled={!canGoForward}
            aria-label="Go forward"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] disabled:opacity-30 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer disabled:cursor-default"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onOpenMusic}
            aria-label="Open Music & Ambient Audio"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
          >
            {isAudioPlaying ? (
              <EqualizerGlyph color={isPrivate ? '#F4F4F6' : accent.text} />
            ) : (
              <Music2 className="w-[18px] h-[18px] text-[#525866] dark:text-[#A1A1AA]" strokeWidth={1.9} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenTabs}
            aria-label={`Open Tab Switcher (${tabCount} tabs)`}
            data-testid="tab-counter-btn"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
          >
            <span className="min-w-[22px] h-[22px] px-1 rounded-[6px] border-[1.7px] border-current flex items-center justify-center text-[11px] font-semibold tabular-nums leading-none">
              {tabCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Browser Settings"
            data-testid="settings-trigger-btn"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
          >
            <Ellipsis className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>
      </nav>
    );
  }

  // Default: Floating Frosted-Glass Bottom Thumb-Zone Pill Bar
  return (
    <div
      className="shrink-0 z-20 px-3 pt-1.5 pb-6 ios-fade-enter"
      data-testid="bottom-thumb-bar"
    >
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) > 42) {
            onCycleAdjacentTab(delta > 0 ? -1 : 1);
          }
        }}
        className={`h-[52px] px-1.5 rounded-[22px] border shadow-lg shadow-black/[0.08] dark:shadow-black/35 flex items-center gap-0.5 ${glass}`}
      >
        {/* Quick Back when history available, else Shield */}
        {canGoBack ? (
          <button
            type="button"
            onClick={onGoBack}
            aria-label="Go back"
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
          >
            <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleShield}
            aria-label={adShieldEnabled ? 'Ad shield active (tap to toggle)' : 'Ad shield paused (tap to enable)'}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
            style={adShieldEnabled ? { color: isPrivate ? '#F4F4F6' : accent.text } : undefined}
          >
            {adShieldEnabled ? (
              <Shield className="w-[16px] h-[16px]" strokeWidth={2} />
            ) : (
              <ShieldOff className="w-[16px] h-[16px] opacity-50" strokeWidth={2} />
            )}
          </button>
        )}

        {/* URL / Domain Display (Tap for Spotlight Search) */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label={`Address bar: ${activeTab.domain}. Tap to search or enter URL`}
          data-testid="address-bar-trigger"
          className="flex-1 min-w-0 h-10 px-1.5 flex items-center gap-1.5 text-left cursor-pointer focus-visible:outline-none"
        >
          {canGoBack && adShieldEnabled && (
            <Shield
              className="w-3.5 h-3.5 shrink-0 opacity-70"
              style={{ color: isPrivate ? '#F4F4F6' : accent.text }}
              aria-hidden="true"
            />
          )}
          <span
            className={`text-[13.5px] font-medium truncate ${
              activeTab.pageKey === 'start'
                ? 'text-[#525866] dark:text-[#A1A1AA]'
                : isPrivate
                  ? 'text-[#F4F4F6]'
                  : 'text-[#111318] dark:text-[#F4F4F6]'
            }`}
          >
            {activeTab.domain}
          </span>
        </button>

        {/* Quick Reload */}
        <button
          type="button"
          onClick={triggerReload}
          aria-label="Reload page"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
        >
          <RotateCw
            className={`w-[15px] h-[15px] transition-transform duration-300 ${
              reloading ? 'rotate-360' : ''
            }`}
            strokeWidth={2}
          />
        </button>

        {/* Music Equalizer Trigger */}
        <button
          type="button"
          onClick={onOpenMusic}
          aria-label="Open Music & Ambient Audio"
          data-testid="music-trigger-btn"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
        >
          {isAudioPlaying ? (
            <EqualizerGlyph color={isPrivate ? '#F4F4F6' : accent.text} />
          ) : (
            <Music2 className="w-[16px] h-[16px] text-[#525866] dark:text-[#A1A1AA]" strokeWidth={1.9} />
          )}
        </button>

        {/* Tab Counter Button [N] */}
        <button
          type="button"
          onClick={onOpenTabs}
          aria-label={`Open Tab Switcher (${tabCount} tabs)`}
          data-testid="tab-counter-btn"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
        >
          <span className="min-w-[21px] h-[21px] px-1 rounded-[6px] border-[1.6px] border-current flex items-center justify-center text-[11px] font-semibold tabular-nums leading-none">
            {tabCount}
          </span>
        </button>

        {/* Settings / Menu ... Button */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Browser Settings"
          data-testid="settings-trigger-btn"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] ios-transition cursor-pointer"
        >
          <Ellipsis className="w-[18px] h-[18px]" strokeWidth={2} />
        </button>
      </div>

      {/* Subtle quick tab cycle row via subtle clickable edge indicator when multiple tabs exist */}
      {tabCount > 1 && (
        <div className="flex items-center justify-center gap-4 mt-1.5">
          <button
            type="button"
            onClick={() => onCycleAdjacentTab(-1)}
            aria-label="Previous tab"
            className="text-[10.5px] font-medium text-[#525866]/70 dark:text-[#A1A1AA]/65 hover:text-[#111318] dark:hover:text-[#F4F4F6] px-2 py-0.5 ios-transition cursor-pointer"
          >
            Prev Tab
          </button>
          <span className="w-1 h-1 rounded-full bg-black/15 dark:bg-white/20" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onCycleAdjacentTab(1)}
            aria-label="Next tab"
            className="text-[10.5px] font-medium text-[#525866]/70 dark:text-[#A1A1AA]/65 hover:text-[#111318] dark:hover:text-[#F4F4F6] px-2 py-0.5 ios-transition cursor-pointer"
          >
            Next Tab
          </button>
        </div>
      )}
    </div>
  );
};

export const EqualizerGlyph: React.FC<{ color: string }> = ({ color }) => (
  <span className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
    <span className="w-[2.5px] h-3.5 rounded-full animate-eq-1" style={{ backgroundColor: color }} />
    <span className="w-[2.5px] h-3.5 rounded-full animate-eq-2" style={{ backgroundColor: color }} />
    <span className="w-[2.5px] h-3.5 rounded-full animate-eq-3" style={{ backgroundColor: color }} />
  </span>
);
