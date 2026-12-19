import React from 'react';
import {
  LayoutGrid,
  List,
  Pin,
  PinOff,
  Plus,
  Shield,
  VolumeX,
  X,
} from 'lucide-react';
import { SPACES } from '../data/catalog';
import type {
  AccentId,
  BrowserTab,
  GlassVibrancy,
  SpaceId,
  TabSwitcherStyle,
  ThemeMode,
} from '../types/browser';
import { getAccentActionColors, getSheetSurfaceClass } from '../utils/themeHelpers';
import { EqualizerGlyph } from './AddressChrome';

interface TabSwitcherSheetProps {
  isOpen: boolean;
  tabs: BrowserTab[];
  allTabs: BrowserTab[];
  activeTabId: string;
  activeSpace: SpaceId;
  isPrivateMode: boolean;
  switcherStyle: TabSwitcherStyle;
  glassVibrancy: GlassVibrancy;
  theme: ThemeMode;
  accentId: AccentId;
  onClose: () => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onTogglePinTab: (tabId: string) => void;
  onToggleMuteTab: (tabId: string) => void;
  onNewTab: () => void;
  onSelectSpace: (space: SpaceId) => void;
  onTogglePrivateMode: () => void;
  onChangeSwitcherStyle: (style: TabSwitcherStyle) => void;
}

export const TabSwitcherSheet: React.FC<TabSwitcherSheetProps> = ({
  isOpen,
  tabs,
  allTabs,
  activeTabId,
  activeSpace,
  isPrivateMode,
  switcherStyle,
  glassVibrancy,
  theme,
  accentId,
  onClose,
  onSelectTab,
  onCloseTab,
  onTogglePinTab,
  onToggleMuteTab,
  onNewTab,
  onSelectSpace,
  onTogglePrivateMode,
  onChangeSwitcherStyle,
}) => {
  if (!isOpen) return null;

  const accent = getAccentActionColors(accentId, theme);
  const sheetBg = isPrivateMode
    ? 'bg-[#0C0C0F]/94 backdrop-blur-2xl text-[#F4F4F6]'
    : getSheetSurfaceClass(glassVibrancy);

  const activeSpaceName = isPrivateMode
    ? 'Private Tabs'
    : SPACES.find((s) => s.id === activeSpace)?.label ?? 'Tabs';

  const privateCount = allTabs.filter((t) => t.isPrivate).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tab Switcher"
      className={`absolute inset-0 z-40 pt-[54px] flex flex-col ios-sheet-enter ${sheetBg}`}
    >
      {/* Header */}
      <header className="px-4 pt-3 pb-2.5 flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          {isPrivateMode && <Shield className="w-4 h-4 text-[#A1A1AA] shrink-0" aria-hidden="true" />}
          <h2
            className={`text-[16px] font-semibold tracking-tight truncate ${
              isPrivateMode ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
            }`}
          >
            {activeSpaceName}
          </h2>
          <span
            className={`text-[12px] font-mono tabular-nums ${
              isPrivateMode ? 'text-[#A1A1AA]' : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            {tabs.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick Grid / List Switch */}
          <div className="inline-flex p-0.5 rounded-[9px] bg-black/[0.06] dark:bg-white/[0.08]">
            <button
              type="button"
              onClick={() => onChangeSwitcherStyle('grid')}
              aria-label="2-Column Grid view"
              aria-pressed={switcherStyle === 'grid'}
              className={`w-7 h-7 rounded-[7px] flex items-center justify-center ios-transition cursor-pointer ${
                switcherStyle === 'grid'
                  ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                  : 'text-[#525866] dark:text-[#A1A1AA]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeSwitcherStyle('list')}
              aria-label="Compact List view"
              aria-pressed={switcherStyle === 'list'}
              className={`w-7 h-7 rounded-[7px] flex items-center justify-center ios-transition cursor-pointer ${
                switcherStyle === 'list'
                  ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                  : 'text-[#525866] dark:text-[#A1A1AA]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 text-[14px] font-semibold cursor-pointer"
            style={{ color: isPrivateMode ? '#F4F4F6' : accent.text }}
          >
            Done
          </button>
        </div>
      </header>

      {/* Tabs Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3.5">
        {switcherStyle === 'grid' ? (
          <div className="grid grid-cols-2 gap-3" data-testid="tab-grid">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              return (
                <div
                  key={tab.id}
                  className={`relative rounded-[18px] overflow-hidden border ios-transition flex flex-col h-[174px] ${
                    isPrivateMode
                      ? 'bg-[#17171C] border-white/[0.1]'
                      : 'bg-white/85 dark:bg-[#181A21]/90 border-black/[0.08] dark:border-white/[0.1]'
                  }`}
                  style={
                    isActive
                      ? {
                          boxShadow: `0 0 0 1.75px ${isPrivateMode ? '#F4F4F6' : accent.bg}`,
                        }
                      : undefined
                  }
                >
                  {/* Card Top Bar */}
                  <div className="px-2.5 py-2 flex items-center justify-between gap-1 border-b border-black/[0.05] dark:border-white/[0.06]">
                    <span
                      className={`text-[11px] font-medium truncate ${
                        isPrivateMode ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
                      }`}
                    >
                      {tab.domain}
                    </span>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePinTab(tab.id)}
                        aria-label={tab.pinned ? `Unpin ${tab.title}` : `Pin ${tab.title}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] cursor-pointer"
                      >
                        {tab.pinned ? (
                          <PinOff className="w-3 h-3" />
                        ) : (
                          <Pin className="w-3 h-3 opacity-65" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCloseTab(tab.id)}
                        aria-label={`Close ${tab.title}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Interactive Preview Body */}
                  <button
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    aria-label={`Switch to tab: ${tab.title}`}
                    className="flex-1 p-3 text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none"
                  >
                    <div className="space-y-1.5">
                      <p
                        className={`text-[12.5px] font-semibold leading-snug line-clamp-2 ${
                          isPrivateMode ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
                        }`}
                      >
                        {tab.title}
                      </p>
                      <p className="text-[10.5px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
                        {tab.url.replace(/^https?:\/\//, '')}
                      </p>
                    </div>

                    {/* Subtle Miniature Wireframe Preview */}
                    <div className="space-y-1.5 opacity-45" aria-hidden="true">
                      <div className="h-1.5 w-3/4 rounded-full bg-current/30" />
                      <div className="h-1.5 w-1/2 rounded-full bg-current/20" />
                    </div>
                  </button>

                  {/* Pinned & Live Audio Indicator Footer */}
                  {(tab.pinned || tab.hasAudio) && (
                    <div className="px-2.5 pb-2 flex items-center justify-between">
                      <span className="text-[10px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                        {tab.pinned ? 'Pinned' : ''}
                      </span>

                      {tab.hasAudio && (
                        <button
                          type="button"
                          onClick={() => onToggleMuteTab(tab.id)}
                          aria-label={tab.isMuted ? `Unmute ${tab.title}` : `Mute ${tab.title}`}
                          className="h-6 px-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1] flex items-center gap-1.5 text-[10px] font-medium cursor-pointer"
                        >
                          {tab.isAudioPlaying && !tab.isMuted ? (
                            <>
                              <EqualizerGlyph color={isPrivateMode ? '#F4F4F6' : accent.text} />
                              <span>Mute</span>
                            </>
                          ) : (
                            <>
                              <VolumeX className="w-3 h-3 opacity-70" />
                              <span>Muted</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Compact List Style */
          <div
            data-testid="tab-list"
            className={`rounded-[16px] border divide-y overflow-hidden ${
              isPrivateMode
                ? 'bg-[#17171C] border-white/[0.1] divide-white/[0.07]'
                : 'bg-white/85 dark:bg-[#181A21]/90 border-black/[0.07] dark:border-white/[0.09] divide-black/[0.06] dark:divide-white/[0.07]'
            }`}
          >
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              return (
                <div
                  key={tab.id}
                  className={`px-3 py-2.5 flex items-center gap-2.5 ${
                    isActive ? 'bg-black/[0.04] dark:bg-white/[0.06]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    aria-label={`Switch to tab: ${tab.title}`}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <p
                      className={`text-[13.5px] font-medium truncate ${
                        isPrivateMode ? 'text-[#F4F4F6]' : 'text-[#111318] dark:text-[#F4F4F6]'
                      }`}
                    >
                      {tab.title}
                    </p>
                    <p className="text-[11px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
                      {tab.pinned ? 'Pinned · ' : ''}
                      {tab.domain}
                    </p>
                  </button>

                  {tab.hasAudio && (
                    <button
                      type="button"
                      onClick={() => onToggleMuteTab(tab.id)}
                      aria-label={tab.isMuted ? `Unmute ${tab.title}` : `Mute ${tab.title}`}
                      className="h-7 px-2 rounded-lg bg-black/[0.05] dark:bg-white/[0.09] flex items-center gap-1.5 text-[11px] cursor-pointer shrink-0"
                    >
                      {tab.isAudioPlaying && !tab.isMuted ? (
                        <EqualizerGlyph color={isPrivateMode ? '#F4F4F6' : accent.text} />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 opacity-65" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onTogglePinTab(tab.id)}
                    aria-label={tab.pinned ? `Unpin ${tab.title}` : `Pin ${tab.title}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] cursor-pointer shrink-0"
                  >
                    {tab.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5 opacity-60" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onCloseTab(tab.id)}
                    aria-label={`Close ${tab.title}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Spaces Switcher Pills, Private Toggle & New Tab */}
      <footer className="px-3.5 pt-2.5 pb-6 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
        {/* Spaces Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Browser Spaces">
          {SPACES.map((space) => {
            const count = allTabs.filter((t) => !t.isPrivate && t.spaceId === space.id).length;
            const selected = !isPrivateMode && activeSpace === space.id;
            return (
              <button
                key={space.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectSpace(space.id)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 ios-transition cursor-pointer ${
                  selected
                    ? 'shadow-xs'
                    : isPrivateMode
                      ? 'bg-white/[0.07] text-[#A1A1AA] hover:text-white'
                      : 'bg-black/[0.05] dark:bg-white/[0.07] text-[#525866] dark:text-[#A1A1AA]'
                }`}
                style={
                  selected
                    ? { backgroundColor: accent.bg, color: accent.ink }
                    : { backgroundColor: '', color: '' }
                }
              >
                {space.label} · {count}
              </button>
            );
          })}
        </div>

        {/* Action Row: Private Mode + New Tab */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onTogglePrivateMode}
            aria-pressed={isPrivateMode}
            className={`h-10 px-3.5 rounded-[13px] text-[12.5px] font-medium inline-flex items-center gap-2 ios-transition cursor-pointer ${
              isPrivateMode
                ? 'bg-[#F4F4F6] text-[#0B0C10]'
                : 'bg-black/[0.06] dark:bg-white/[0.08] text-[#111318] dark:text-[#F4F4F6]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Private · {privateCount}</span>
          </button>

          <button
            type="button"
            onClick={onNewTab}
            aria-label="Open new tab"
            className="h-10 px-4 rounded-[13px] text-[13px] font-semibold inline-flex items-center gap-1.5 ios-transition active:scale-95 cursor-pointer"
            style={{
              backgroundColor: isPrivateMode ? '#F4F4F6' : accent.bg,
              color: isPrivateMode ? '#0B0C10' : accent.ink,
            }}
          >
            <Plus className="w-4 h-4 stroke-[2.2]" />
            <span>New Tab</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
